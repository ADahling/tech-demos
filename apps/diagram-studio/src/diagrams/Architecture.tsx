import type { ReactNode } from "react"

import { ArrowLabel, Defs, estText, grid, LegendStrip, NodeBox, Paper } from "@/diagrams/primitives"
import type { ArchDoc, ArchEdgeKind } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

interface Placed {
  x: number
  y: number
  w: number
  h: number
  cx: number
  cy: number
}

function edgeStyle(skin: Skin, kind: ArchEdgeKind) {
  switch (kind) {
    case "flow":
      return { stroke: skin.muted, width: 1.2, dash: undefined, marker: "ds-arrow", color: skin.muted }
    case "link":
      return { stroke: skin.link, width: 1.2, dash: undefined, marker: "ds-arrow-link", color: skin.link }
    case "accent":
      return { stroke: skin.accent, width: 1.4, dash: undefined, marker: "ds-arrow-accent", color: skin.accent }
    case "return":
      return { stroke: skin.muted, width: 1, dash: "4,3", marker: "ds-arrow", color: skin.muted }
    default: {
      const exhaustive: never = kind
      throw new Error(`unknown edge kind ${String(exhaustive)}`)
    }
  }
}

const NODE_H = 64
const ROW_GAP = 40
const COL_GAP = 72

export function ArchitectureSvg({ doc, skin }: { doc: ArchDoc; skin: Skin }) {
  const nodes = doc.nodes
  const ids = nodes.map((n) => n.id)

  // Column = longest path from a source, following forward edges only.
  const col = new Map<string, number>(ids.map((id) => [id, 0]))
  for (let pass = 0; pass < nodes.length; pass++) {
    for (const e of doc.edges) {
      if (!col.has(e.from) || !col.has(e.to) || e.kind === "return" || e.from === e.to) continue
      const want = (col.get(e.from) ?? 0) + 1
      if (want > (col.get(e.to) ?? 0) && want < nodes.length + 1) col.set(e.to, want)
    }
  }

  const byCol: string[][] = []
  for (const n of nodes) {
    const c = col.get(n.id) ?? 0
    byCol[c] = byCol[c] ?? []
    byCol[c].push(n.id)
  }
  const columns = byCol.filter((c) => c && c.length > 0)

  const widthOf = (id: string) => {
    const n = nodes.find((x) => x.id === id)
    if (!n) return 128
    return Math.max(
      128,
      grid(estText(n.label, 12) + 48),
      grid(estText(n.sublabel, 9, true) + 32),
    )
  }

  const colWidths = columns.map((c) => Math.max(...c.map(widthOf)))
  const colHeights = columns.map((c) => c.length * NODE_H + (c.length - 1) * ROW_GAP)
  const contentH = Math.max(...colHeights, NODE_H)

  const placed = new Map<string, Placed>()
  let x = 40
  columns.forEach((c, ci) => {
    const w = colWidths[ci]
    const top = 48 + grid((contentH - colHeights[ci]) / 2)
    c.forEach((id, ri) => {
      const y = top + ri * (NODE_H + ROW_GAP)
      placed.set(id, { x, y, w, h: NODE_H, cx: x + w / 2, cy: y + NODE_H / 2 })
    })
    x += w + COL_GAP
  })

  const width = Math.max(960, x - COL_GAP + 40)
  const legendY = 48 + contentH + 44
  const height = legendY + 48

  const arrows: ReactNode[] = []
  const labels: ReactNode[] = []
  doc.edges.forEach((e, i) => {
    const a = placed.get(e.from)
    const b = placed.get(e.to)
    if (!a || !b) return
    const s = edgeStyle(skin, e.kind)
    const common = {
      stroke: s.stroke,
      strokeWidth: s.width,
      strokeDasharray: s.dash,
      markerEnd: `url(#${s.marker})`,
      fill: "none",
    }
    if (b.x >= a.x + a.w) {
      // target to the right
      if (Math.abs(a.cy - b.cy) < 2) {
        const y = a.cy + (e.kind === "return" ? 16 : 0)
        arrows.push(<line key={i} x1={a.x + a.w} y1={y} x2={b.x} y2={y} {...common} />)
        labels.push(
          <ArrowLabel key={i} skin={skin} x={(a.x + a.w + b.x) / 2} y={y - 8} text={e.label} color={s.color} />,
        )
      } else {
        const down = b.cy > a.cy
        const entryY = down ? b.y : b.y + b.h
        const d = `M ${a.x + a.w},${a.cy} H ${b.cx - 8} Q ${b.cx},${a.cy} ${b.cx},${a.cy + (down ? 8 : -8)} V ${entryY}`
        arrows.push(<path key={i} d={d} {...common} />)
        labels.push(
          <ArrowLabel key={i} skin={skin} x={(a.x + a.w + b.cx) / 2} y={a.cy - 8} text={e.label} color={s.color} />,
        )
      }
    } else if (a.x >= b.x + b.w) {
      // target to the left — draw as a return lane below both
      const y = Math.max(a.y + a.h, b.y + b.h) + 20
      const d = `M ${a.cx},${a.y + a.h} V ${y - 8} Q ${a.cx},${y} ${a.cx - 8},${y} H ${b.cx + 8} Q ${b.cx},${y} ${b.cx},${y - 8} V ${b.y + b.h}`
      arrows.push(<path key={i} d={d} {...common} />)
      labels.push(<ArrowLabel key={i} skin={skin} x={(a.cx + b.cx) / 2} y={y + 3} text={e.label} color={s.color} />)
    } else {
      // same column — vertical
      const down = b.cy > a.cy
      arrows.push(
        <line
          key={i}
          x1={a.cx}
          y1={down ? a.y + a.h : a.y}
          x2={b.cx}
          y2={down ? b.y : b.y + b.h}
          {...common}
        />,
      )
      labels.push(
        <ArrowLabel key={i} skin={skin} x={a.cx} y={(a.cy + b.cy) / 2} text={e.label} color={s.color} />,
      )
    }
  })

  // Ghost numerals only where the box is wide enough that they stay clear
  // of the centered label (the editorial wink from the skill's examples).
  const ghostNumbers = new Map<string, string>()
  let ghostIndex = 0
  for (const n of nodes) {
    if (n.role === "focal" || n.role === "backend") {
      ghostIndex++
      const p = placed.get(n.id)
      if (p && p.w >= 152) ghostNumbers.set(n.id, String(ghostIndex).padStart(2, "0"))
    }
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">Architecture diagram: {nodes.map((n) => n.label).join(", ")}.</desc>
      <Defs skin={skin} />
      <Paper skin={skin} />
      {arrows}
      {labels}
      {nodes.map((n) => {
        const p = placed.get(n.id)
        if (!p) return null
        const ghost = ghostNumbers.get(n.id)
        return (
          <NodeBox
            key={n.id}
            skin={skin}
            x={p.x}
            y={p.y}
            w={p.w}
            h={p.h}
            label={n.label}
            sublabel={n.sublabel || undefined}
            role={n.role}
            ghost={ghost}
          />
        )
      })}
      <LegendStrip
        skin={skin}
        y={legendY}
        width={width}
        items={[
          { kind: "box", fill: skin.accentTint, stroke: skin.accent, label: "Focal" },
          { kind: "box", fill: skin.nodeFill, stroke: skin.ink, label: "Service" },
          { kind: "box", fill: skin.inkFaint(0.05), stroke: skin.muted, label: "Store" },
          { kind: "box", fill: skin.inkFaint(0.03), stroke: skin.inkFaint(0.3), label: "External" },
          { kind: "arrow", stroke: skin.link, marker: "ds-arrow-link", label: "Request" },
          { kind: "arrow", stroke: skin.accent, marker: "ds-arrow-accent", label: "Primary flow" },
          { kind: "arrow", stroke: skin.muted, dash: "4,3", marker: "ds-arrow", label: "Return / async" },
        ]}
      />
    </svg>
  )
}
