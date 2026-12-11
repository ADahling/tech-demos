import type { ReactNode } from "react"

import { ArrowLabel, Defs, LegendStrip, NodeBox, Paper } from "@/diagrams/primitives"
import type { SeqKind, SequenceDoc } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

const W = 1000
const ACTOR_Y = 40
const ACTOR_H = 64
const FIRST_MSG_Y = 160
const MSG_GAP = 56

function msgStyle(skin: Skin, kind: SeqKind) {
  switch (kind) {
    case "call":
      return { stroke: skin.muted, width: 1.2, dash: undefined, marker: "ds-arrow", color: skin.muted }
    case "return":
      return { stroke: skin.muted, width: 1.2, dash: "5,4", marker: "ds-arrow", color: skin.muted }
    case "accent":
      return { stroke: skin.accent, width: 1.4, dash: undefined, marker: "ds-arrow-accent", color: skin.accent }
    default: {
      const exhaustive: never = kind
      throw new Error(`unknown message kind ${String(exhaustive)}`)
    }
  }
}

export function SequenceSvg({ doc, skin }: { doc: SequenceDoc; skin: Skin }) {
  const n = Math.max(doc.actors.length, 1)
  const span = W - 240
  const laneX = (i: number) => (n === 1 ? W / 2 : 120 + Math.round(((span / (n - 1)) * i) / 4) * 4)

  const lanes = new Map(doc.actors.map((a, i) => [a.id, laneX(i)]))
  const lastY = FIRST_MSG_Y + Math.max(doc.messages.length - 1, 0) * MSG_GAP
  const lifelineEnd = lastY + 32
  const legendY = lifelineEnd + 36
  const height = legendY + 48

  const arrows: ReactNode[] = []
  doc.messages.forEach((m, i) => {
    const x1 = lanes.get(m.from)
    const x2 = lanes.get(m.to)
    if (x1 === undefined || x2 === undefined) return
    const y = FIRST_MSG_Y + i * MSG_GAP
    const s = msgStyle(skin, m.kind)
    if (m.from === m.to) {
      arrows.push(
        <g key={i}>
          <path
            d={`M ${x1 + 4} ${y - 12} L ${x1 + 40} ${y - 12} L ${x1 + 40} ${y + 12} L ${x1 + 4} ${y + 12}`}
            fill="none"
            stroke={s.stroke}
            strokeWidth={s.width}
            strokeDasharray={s.dash}
            markerEnd={`url(#${s.marker})`}
          />
          <ArrowLabel skin={skin} x={x1 + 52} y={y + 3} text={m.label.toUpperCase()} color={s.color} anchor="start" />
        </g>,
      )
      return
    }
    arrows.push(
      <g key={i}>
        <line
          x1={x1}
          y1={y}
          x2={x2 + (x2 > x1 ? -2 : 2)}
          y2={y}
          stroke={s.stroke}
          strokeWidth={s.width}
          strokeDasharray={s.dash}
          markerEnd={`url(#${s.marker})`}
        />
        <ArrowLabel skin={skin} x={(x1 + x2) / 2} y={y - 8} text={m.label.toUpperCase()} color={s.color} />
      </g>,
    )
  })

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">
        Sequence diagram between {doc.actors.map((a) => a.label).join(", ")} with {doc.messages.length} messages.
      </desc>
      <Defs skin={skin} />
      <Paper skin={skin} />

      {/* lifelines */}
      {doc.actors.map((a, i) => (
        <line
          key={a.id}
          x1={laneX(i)}
          y1={ACTOR_Y + ACTOR_H}
          x2={laneX(i)}
          y2={lifelineEnd}
          stroke={skin.inkFaint(0.22)}
          strokeWidth={1}
          strokeDasharray="3,3"
        />
      ))}

      {arrows}

      {/* actor boxes on top so lifelines tuck underneath */}
      {doc.actors.map((a, i) => (
        <NodeBox
          key={a.id}
          skin={skin}
          x={laneX(i) - 72}
          y={ACTOR_Y}
          w={144}
          h={ACTOR_H}
          label={a.label}
          sublabel={a.sublabel || undefined}
          role={i === 0 ? "external" : "backend"}
          tag={i === 0 ? "EXT" : `A${i + 1}`}
        />
      ))}

      <LegendStrip
        skin={skin}
        y={legendY}
        width={W}
        items={[
          { kind: "arrow", stroke: skin.muted, marker: "ds-arrow", label: "Message" },
          { kind: "arrow", stroke: skin.accent, marker: "ds-arrow-accent", label: "Primary path" },
          { kind: "arrow", stroke: skin.muted, dash: "5,4", marker: "ds-arrow", label: "Return" },
          { kind: "note", label: "Time flows top to bottom." },
        ]}
      />
    </svg>
  )
}
