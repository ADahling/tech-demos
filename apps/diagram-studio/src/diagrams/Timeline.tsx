import { Defs, LegendStrip, Paper } from "@/diagrams/primitives"
import type { TimelineDoc } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

const W = 1000
const BASE_Y = 240

export function TimelineSvg({ doc, skin }: { doc: TimelineDoc; skin: Skin }) {
  const n = Math.max(doc.events.length, 1)
  const x = (i: number) => (n === 1 ? W / 2 : 100 + Math.round(((800 / (n - 1)) * i) / 4) * 4)
  const legendY = 396
  const height = 440

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">Timeline with {doc.events.length} events: {doc.events.map((e) => e.label).join(", ")}.</desc>
      <Defs skin={skin} />
      <Paper skin={skin} />

      {/* ghost year/date markers */}
      {doc.events.length > 0 && (
        <text x={60} y={340} fill={skin.inkFaint(0.06)} fontSize={72} fontWeight={600} fontFamily={skin.mono}>
          {doc.events[0].date}
        </text>
      )}

      {/* baseline + caps */}
      <line x1={80} y1={BASE_Y} x2={920} y2={BASE_Y} stroke={skin.inkFaint(0.45)} strokeWidth={1} />
      <line x1={80} y1={BASE_Y - 8} x2={80} y2={BASE_Y + 8} stroke={skin.inkFaint(0.2)} strokeWidth={1} />
      <line x1={920} y1={BASE_Y - 8} x2={920} y2={BASE_Y + 8} stroke={skin.inkFaint(0.2)} strokeWidth={1} />

      {doc.events.map((e, i) => {
        const cx = x(i)
        const above = i % 2 === 1
        const stemEnd = above ? BASE_Y - (e.major ? 80 : 56) : BASE_Y + (e.major ? 80 : 56)
        const dateY = above ? stemEnd - 28 : stemEnd + 16
        const labelY = above ? stemEnd - 12 : stemEnd + 32
        const subY = above ? stemEnd + 4 : stemEnd + 48
        return (
          <g key={i}>
            <line
              x1={cx}
              y1={Math.min(BASE_Y, stemEnd)}
              x2={cx}
              y2={Math.max(BASE_Y, stemEnd)}
              stroke={e.major ? skin.accent : skin.inkFaint(0.3)}
              strokeWidth={1}
            />
            <circle cx={cx} cy={BASE_Y} r={e.major ? 6 : 4} fill={e.major ? skin.accent : skin.ink} />
            <text
              x={cx}
              y={dateY}
              fill={e.major ? skin.accent : skin.muted}
              fontSize={8}
              fontFamily={skin.mono}
              textAnchor="middle"
              letterSpacing="0.14em"
            >
              {e.date.toUpperCase()}
            </text>
            <text
              x={cx}
              y={labelY}
              fill={skin.ink}
              fontSize={e.major ? 14 : 12}
              fontWeight={600}
              fontFamily={skin.sans}
              textAnchor="middle"
            >
              {e.label}
            </text>
            {e.sublabel && (
              <text x={cx} y={subY} fill={skin.muted} fontSize={9} fontFamily={skin.mono} textAnchor="middle">
                {e.sublabel}
              </text>
            )}
          </g>
        )
      })}

      <LegendStrip
        skin={skin}
        y={legendY}
        width={W}
        items={[
          { kind: "dot", fill: skin.ink, r: 4, label: "Event" },
          { kind: "dot", fill: skin.accent, r: 6, label: "Major milestone" },
          { kind: "note", label: "Events alternate above and below the baseline." },
        ]}
      />
    </svg>
  )
}
