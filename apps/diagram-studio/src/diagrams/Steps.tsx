import type { ReactNode } from "react"

import { Defs, grid, LegendStrip, Paper } from "@/diagrams/primitives"
import { alpha, type Skin } from "@/lib/tokens"
import type { StepsDoc } from "@/lib/model"

const W = 1000
const TOP = 72
const BOX_H = 88
const GAP = 48

export function StepsSvg({ doc, skin }: { doc: StepsDoc; skin: Skin }) {
  const n = Math.max(doc.items.length, 1)
  const boxW = grid(Math.min(192, (W - 80 - (n - 1) * GAP) / n))
  const total = n * boxW + (n - 1) * GAP
  const startX = grid((W - total) / 2)
  const legendY = TOP + BOX_H + 60
  const height = legendY + 48

  const items: ReactNode[] = []
  doc.items.forEach((item, i) => {
    const x = startX + i * (boxW + GAP)
    const focal = i === doc.items.length - 1
    items.push(
      <g key={i}>
        <rect x={x} y={TOP} width={boxW} height={BOX_H} rx={6} fill={skin.paper} />
        <rect
          x={x}
          y={TOP}
          width={boxW}
          height={BOX_H}
          rx={6}
          fill={focal ? skin.accentTint : skin.nodeFill}
          stroke={focal ? skin.accent : skin.ink}
          strokeWidth={1}
        />
        <text
          x={x + boxW - 10}
          y={TOP + BOX_H - 10}
          fill={focal ? alpha(skin.accent, 0.14) : skin.inkFaint(0.07)}
          fontSize={40}
          fontWeight={600}
          fontFamily={skin.mono}
          textAnchor="end"
        >
          {String(i + 1).padStart(2, "0")}
        </text>
        <text
          x={x + 12}
          y={TOP + 32}
          fill={skin.ink}
          fontSize={13}
          fontWeight={600}
          fontFamily={skin.sans}
        >
          {item.label}
        </text>
        {item.sublabel && (
          <text x={x + 12} y={TOP + 50} fill={skin.muted} fontSize={9} fontFamily={skin.mono}>
            {item.sublabel}
          </text>
        )}
      </g>,
    )
    if (i < doc.items.length - 1) {
      const accent = i === doc.items.length - 2
      items.push(
        <line
          key={`a${i}`}
          x1={x + boxW}
          y1={TOP + BOX_H / 2}
          x2={x + boxW + GAP - 4}
          y2={TOP + BOX_H / 2}
          stroke={accent ? skin.accent : skin.muted}
          strokeWidth={accent ? 1.4 : 1.2}
          markerEnd={`url(#${accent ? "ds-arrow-accent" : "ds-arrow"})`}
        />,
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
      <desc id="ds-desc">{doc.items.length} steps: {doc.items.map((s) => s.label).join(", ")}.</desc>
      <Defs skin={skin} />
      <Paper skin={skin} />
      {items}
      <LegendStrip
        skin={skin}
        y={legendY}
        width={W}
        items={[
          { kind: "box", fill: skin.nodeFill, stroke: skin.ink, label: "Stage" },
          { kind: "box", fill: skin.accentTint, stroke: skin.accent, label: "Destination" },
          { kind: "note", label: "Read left to right." },
        ]}
      />
    </svg>
  )
}
