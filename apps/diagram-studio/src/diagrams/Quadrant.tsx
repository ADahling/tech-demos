import { alpha, type Skin } from "@/lib/tokens"
import type { QuadrantDoc } from "@/lib/model"
import { Defs, LegendStrip, Paper } from "@/diagrams/primitives"

const W = 1000
const PLOT = { x1: 120, x2: 880, y1: 80, y2: 420 }
const MIDX = (PLOT.x1 + PLOT.x2) / 2
const MIDY = (PLOT.y1 + PLOT.y2) / 2

export function QuadrantSvg({ doc, skin }: { doc: QuadrantDoc; skin: Skin }) {
  const legendY = 456
  const height = 500
  const px = (x: number) => PLOT.x1 + (x / 100) * (PLOT.x2 - PLOT.x1)
  const py = (y: number) => PLOT.y2 - (y / 100) * (PLOT.y2 - PLOT.y1)

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">
        2×2 quadrant with {doc.items.length} items across {doc.corners.join(", ")}.
      </desc>
      <Defs skin={skin} />
      <Paper skin={skin} />

      {/* subtle tint on the top-left quadrant only */}
      <rect x={PLOT.x1} y={PLOT.y1} width={MIDX - PLOT.x1} height={MIDY - PLOT.y1} fill={alpha(skin.accent, 0.03)} />

      {/* axis cross */}
      <line x1={PLOT.x1} y1={MIDY} x2={PLOT.x2} y2={MIDY} stroke={skin.inkFaint(0.45)} strokeWidth={1} />
      <line x1={MIDX} y1={PLOT.y1} x2={MIDX} y2={PLOT.y2} stroke={skin.inkFaint(0.45)} strokeWidth={1} />

      {/* axis end labels */}
      <text x={PLOT.x2} y={MIDY + 16} fill={skin.muted} fontSize={8} fontFamily={skin.mono} textAnchor="end" letterSpacing="0.14em">
        {doc.xHigh.toUpperCase()} →
      </text>
      <text x={PLOT.x1} y={MIDY + 16} fill={skin.muted} fontSize={8} fontFamily={skin.mono} letterSpacing="0.14em">
        ← {doc.xLow.toUpperCase()}
      </text>
      <text x={MIDX + 12} y={PLOT.y1} fill={skin.muted} fontSize={8} fontFamily={skin.mono} letterSpacing="0.14em">
        ↑ {doc.yHigh.toUpperCase()}
      </text>
      <text x={MIDX + 12} y={PLOT.y2 + 12} fill={skin.muted} fontSize={8} fontFamily={skin.mono} letterSpacing="0.14em">
        ↓ {doc.yLow.toUpperCase()}
      </text>

      {/* corner labels */}
      <text x={PLOT.x1 + 20} y={PLOT.y1 + 24} fill={skin.accent} fontSize={9} fontFamily={skin.mono} letterSpacing="0.18em" fontWeight={600}>
        {doc.corners[0].toUpperCase()}
      </text>
      <text x={PLOT.x2 - 20} y={PLOT.y1 + 24} fill={skin.muted} fontSize={9} fontFamily={skin.mono} textAnchor="end" letterSpacing="0.18em">
        {doc.corners[1].toUpperCase()}
      </text>
      <text x={PLOT.x1 + 20} y={PLOT.y2 - 8} fill={skin.muted} fontSize={9} fontFamily={skin.mono} letterSpacing="0.18em">
        {doc.corners[2].toUpperCase()}
      </text>
      <text x={PLOT.x2 - 20} y={PLOT.y2 - 8} fill={skin.muted} fontSize={9} fontFamily={skin.mono} textAnchor="end" letterSpacing="0.18em">
        {doc.corners[3].toUpperCase()}
      </text>

      {/* items */}
      {doc.items.map((item, i) => {
        const cx = px(item.x)
        const cy = py(item.y)
        const flip = cx > PLOT.x2 - 140
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={item.focal ? 6 : 4} fill={item.focal ? skin.accent : skin.ink} />
            <text
              x={flip ? cx - 12 : cx + 12}
              y={cy + 4}
              fill={item.focal ? skin.ink : skin.muted}
              fontSize={11}
              fontWeight={item.focal ? 600 : 400}
              fontFamily={skin.sans}
              textAnchor={flip ? "end" : "start"}
            >
              {item.label}
            </text>
          </g>
        )
      })}

      <LegendStrip
        skin={skin}
        y={legendY}
        width={W}
        items={[
          { kind: "dot", fill: skin.accent, r: 6, label: "Focal item" },
          { kind: "dot", fill: skin.ink, r: 4, label: "Item" },
          { kind: "note", label: "Position is the signal. Colour is reserved for the focal item." },
        ]}
      />
    </svg>
  )
}
