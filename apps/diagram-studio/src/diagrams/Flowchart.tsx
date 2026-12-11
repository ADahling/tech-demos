import type { ReactNode } from "react"

import { ArrowLabel, Defs, estText, grid, LegendStrip, Paper } from "@/diagrams/primitives"
import type { FlowDoc, FlowKind } from "@/lib/model"
import { type Skin } from "@/lib/tokens"

const W = 1000
const CX = 440
const GAP = 40

function shapeH(kind: FlowKind): number {
  return kind === "decision" ? 96 : 48
}

export function FlowchartSvg({ doc, skin }: { doc: FlowDoc; skin: Skin }) {
  const shapes: ReactNode[] = []
  const arrows: ReactNode[] = []

  // vertical placement
  let y = 40
  const tops: number[] = []
  doc.steps.forEach((s) => {
    tops.push(y)
    y += shapeH(s.kind) + GAP
  })
  const contentBottom = y - GAP
  const legendY = contentBottom + 44
  const height = legendY + 48

  doc.steps.forEach((s, i) => {
    const top = tops[i]
    const h = shapeH(s.kind)
    const cy = top + h / 2
    const w = Math.max(160, grid(estText(s.label, 12) + 56))

    switch (s.kind) {
      case "start":
        shapes.push(
          <g key={i}>
            <rect x={CX - w / 2} y={top} width={w} height={h} rx={24} fill={skin.inkFaint(0.03)} stroke={skin.inkFaint(0.3)} strokeWidth={1} />
            <text x={CX} y={cy + 4} fill={skin.ink} fontSize={12} fontWeight={600} fontFamily={skin.sans} textAnchor="middle">
              {s.label}
            </text>
          </g>,
        )
        break
      case "step":
        shapes.push(
          <g key={i}>
            <rect x={CX - w / 2} y={top} width={w} height={h} rx={6} fill={skin.nodeFill} stroke={skin.ink} strokeWidth={1} />
            <text x={CX} y={cy + 4} fill={skin.ink} fontSize={12} fontWeight={600} fontFamily={skin.sans} textAnchor="middle">
              {s.label}
            </text>
          </g>,
        )
        break
      case "decision": {
        const dw = Math.max(220, grid(estText(s.label, 12) + 96))
        shapes.push(
          <g key={i}>
            <polygon
              points={`${CX},${top} ${CX + dw / 2},${cy} ${CX},${top + h} ${CX - dw / 2},${cy}`}
              fill={skin.nodeFill}
              stroke={skin.ink}
              strokeWidth={1}
            />
            <text x={CX} y={cy + 4} fill={skin.ink} fontSize={12} fontWeight={600} fontFamily={skin.sans} textAnchor="middle">
              {s.label}
            </text>
          </g>,
        )
        if (s.no) {
          const nw = Math.max(144, grid(estText(s.no, 12) + 48))
          const nx = CX + dw / 2 + 112
          arrows.push(
            <g key={`no-${i}`}>
              <line x1={CX + dw / 2} y1={cy} x2={nx - 4} y2={cy} stroke={skin.muted} strokeWidth={1.2} markerEnd="url(#ds-arrow)" />
              <ArrowLabel skin={skin} x={CX + dw / 2 + 56} y={cy - 8} text="NO" />
            </g>,
          )
          shapes.push(
            <g key={`not-${i}`}>
              <rect x={nx} y={cy - 24} width={nw} height={48} rx={24} fill={skin.inkFaint(0.02)} stroke={skin.inkFaint(0.2)} strokeWidth={1} strokeDasharray="4,3" />
              <text x={nx + nw / 2} y={cy + 4} fill={skin.muted} fontSize={12} fontWeight={500} fontFamily={skin.sans} textAnchor="middle">
                {s.no}
              </text>
            </g>,
          )
        }
        break
      }
      case "end":
        shapes.push(
          <g key={i}>
            <rect x={CX - w / 2} y={top} width={w} height={h} rx={24} fill={skin.accentTint} stroke={skin.accent} strokeWidth={1} />
            <text x={CX} y={cy + 4} fill={skin.ink} fontSize={12} fontWeight={600} fontFamily={skin.sans} textAnchor="middle">
              {s.label}
            </text>
          </g>,
        )
        break
      default: {
        const exhaustive: never = s.kind
        throw new Error(`unknown step kind ${String(exhaustive)}`)
      }
    }

    // connector to the next shape
    if (i < doc.steps.length - 1) {
      const next = doc.steps[i + 1]
      const accent = next.kind === "end"
      const fromDecision = s.kind === "decision"
      arrows.push(
        <g key={`c-${i}`}>
          <line
            x1={CX}
            y1={top + h}
            x2={CX}
            y2={tops[i + 1] - 2}
            stroke={accent ? skin.accent : skin.muted}
            strokeWidth={accent ? 1.4 : 1.2}
            markerEnd={`url(#${accent ? "ds-arrow-accent" : "ds-arrow"})`}
          />
          {fromDecision && (
            <ArrowLabel
              skin={skin}
              x={CX + 24}
              y={top + h + GAP / 2 + 3}
              text="YES"
              color={accent ? skin.accent : skin.muted}
            />
          )}
        </g>,
      )
    }
  })

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">Flowchart with {doc.steps.length} steps.</desc>
      <Defs skin={skin} />
      <Paper skin={skin} />
      {arrows}
      {shapes}
      <LegendStrip
        skin={skin}
        y={legendY}
        width={W}
        items={[
          { kind: "box", fill: skin.nodeFill, stroke: skin.ink, label: "Step / decision" },
          { kind: "box", fill: skin.accentTint, stroke: skin.accent, label: "Outcome" },
          { kind: "box", fill: skin.inkFaint(0.02), stroke: skin.inkFaint(0.2), label: "Early exit" },
          { kind: "note", label: "The happy path runs straight down." },
        ]}
      />
    </svg>
  )
}
