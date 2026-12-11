// Shared SVG building blocks in the Diagram Design idiom (adapted from
// cathrynlavery/diagram-design, MIT): paper + dot grid, chamfered arrow
// markers, node boxes with role treatments, paper-masked arrow labels,
// and the bottom legend strip. No shadows, 4px grid, one accent.

import type { ReactNode } from "react"

import type { ArchRole } from "@/lib/model"
import { alpha, type Skin } from "@/lib/tokens"

/** Round to the 4px grid the style guide enforces. */
export function grid(n: number): number {
  return Math.round(n / 4) * 4
}

/** Width estimate: Latin advance ≈ 0.6em sans / 0.62em mono. */
export function estText(s: string, size: number, mono = false): number {
  return s.length * size * (mono ? 0.62 : 0.6)
}

export function Defs({ skin }: { skin: Skin }) {
  return (
    <defs>
      <pattern id="ds-dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.9" fill={skin.inkFaint(0.1)} />
      </pattern>
      <marker id="ds-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={skin.muted} />
      </marker>
      <marker id="ds-arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={skin.accent} />
      </marker>
      <marker id="ds-arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
        <polygon points="0 0, 8 3, 0 6" fill={skin.link} />
      </marker>
    </defs>
  )
}

export function Paper({ skin }: { skin: Skin }) {
  return (
    <>
      <rect width="100%" height="100%" fill={skin.paper} />
      {skin.dots && <rect width="100%" height="100%" fill="url(#ds-dots)" opacity="0.55" />}
    </>
  )
}

export interface RoleStyle {
  fill: string
  stroke: string
  dash?: string
  tag: string
  tagColor: string
  tagStroke: string
}

export function roleStyle(skin: Skin, role: ArchRole): RoleStyle {
  switch (role) {
    case "focal":
      return {
        fill: skin.accentTint,
        stroke: skin.accent,
        tag: "CORE",
        tagColor: skin.accent,
        tagStroke: alpha(skin.accent, 0.5),
      }
    case "backend":
      return {
        fill: skin.nodeFill,
        stroke: skin.ink,
        tag: "SVC",
        tagColor: skin.ink,
        tagStroke: skin.inkFaint(0.4),
      }
    case "store":
      return {
        fill: skin.inkFaint(0.05),
        stroke: skin.muted,
        tag: "STORE",
        tagColor: skin.muted,
        tagStroke: skin.inkFaint(0.35),
      }
    case "external":
      return {
        fill: skin.inkFaint(0.03),
        stroke: skin.inkFaint(0.3),
        tag: "EXT",
        tagColor: skin.soft,
        tagStroke: skin.inkFaint(0.22),
      }
    case "input":
      return {
        fill: skin.inkFaint(0.06),
        stroke: skin.soft,
        tag: "EDGE",
        tagColor: skin.soft,
        tagStroke: skin.inkFaint(0.3),
      }
    default: {
      const exhaustive: never = role
      throw new Error(`unknown role ${String(exhaustive)}`)
    }
  }
}

export function NodeBox({
  skin,
  x,
  y,
  w,
  h,
  label,
  sublabel,
  role,
  tag,
  ghost,
}: {
  skin: Skin
  x: number
  y: number
  w: number
  h: number
  label: string
  sublabel?: string
  role: ArchRole
  tag?: string
  ghost?: string
}) {
  const rs = roleStyle(skin, role)
  const cx = x + w / 2
  const labelY = sublabel ? y + h / 2 + 4 : y + h / 2 + 4
  const tagText = tag ?? rs.tag
  const tagW = grid(estText(tagText, 7, true) + 12)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={skin.paper} />
      <rect x={x} y={y} width={w} height={h} rx={6} fill={rs.fill} stroke={rs.stroke} strokeWidth={1} />
      <rect
        x={x + 8}
        y={y + 8}
        width={tagW}
        height={12}
        rx={2}
        fill="transparent"
        stroke={rs.tagStroke}
        strokeWidth={0.8}
      />
      <text
        x={x + 8 + tagW / 2}
        y={y + 17}
        fill={rs.tagColor}
        fontSize={7}
        fontFamily={skin.mono}
        textAnchor="middle"
        letterSpacing="0.08em"
      >
        {tagText}
      </text>
      {ghost && (
        <text
          x={x + w - 8}
          y={y + h - 4}
          fill={role === "focal" ? alpha(skin.accent, 0.1) : skin.inkFaint(0.06)}
          fontSize={32}
          fontWeight={600}
          fontFamily={skin.mono}
          textAnchor="end"
        >
          {ghost}
        </text>
      )}
      <text
        x={cx}
        y={labelY}
        fill={skin.ink}
        fontSize={12}
        fontWeight={600}
        fontFamily={skin.sans}
        textAnchor="middle"
      >
        {label}
      </text>
      {sublabel && (
        <text x={cx} y={labelY + 16} fill={skin.muted} fontSize={9} fontFamily={skin.mono} textAnchor="middle">
          {sublabel}
        </text>
      )}
    </g>
  )
}

/** A mono arrow label on an opaque paper chip, so it can sit on a line. */
export function ArrowLabel({
  skin,
  x,
  y,
  text,
  color,
  anchor = "middle",
}: {
  skin: Skin
  x: number
  y: number
  text: string
  color?: string
  anchor?: "middle" | "start" | "end"
}) {
  if (!text) return null
  const w = grid(estText(text, 8, true) + 12)
  const rx = anchor === "middle" ? x - w / 2 : anchor === "start" ? x : x - w
  return (
    <g>
      <rect x={rx} y={y - 9} width={w} height={12} rx={2} fill={skin.paper} />
      <text
        x={x}
        y={y}
        fill={color ?? skin.muted}
        fontSize={8}
        fontFamily={skin.mono}
        textAnchor={anchor}
        letterSpacing="0.08em"
      >
        {text}
      </text>
    </g>
  )
}

export type LegendItem =
  | { kind: "box"; fill: string; stroke: string; label: string }
  | { kind: "dot"; fill: string; r: number; label: string }
  | { kind: "arrow"; stroke: string; dash?: string; marker: string; label: string }
  | { kind: "note"; label: string }

export function LegendStrip({
  skin,
  y,
  width,
  items,
}: {
  skin: Skin
  y: number
  width: number
  items: LegendItem[]
}) {
  let x = 40
  const rendered: ReactNode[] = []
  for (const [i, item] of items.entries()) {
    switch (item.kind) {
      case "box":
        rendered.push(
          <g key={i}>
            <rect x={x} y={y + 26} width={14} height={10} rx={2} fill={item.fill} stroke={item.stroke} strokeWidth={1} />
            <text x={x + 20} y={y + 34} fill={skin.muted} fontSize={8.5} fontFamily={skin.sans}>
              {item.label}
            </text>
          </g>,
        )
        x = grid(x + 20 + estText(item.label, 8.5) + 28)
        break
      case "dot":
        rendered.push(
          <g key={i}>
            <circle cx={x + 7} cy={y + 31} r={item.r} fill={item.fill} />
            <text x={x + 20} y={y + 34} fill={skin.muted} fontSize={8.5} fontFamily={skin.sans}>
              {item.label}
            </text>
          </g>,
        )
        x = grid(x + 20 + estText(item.label, 8.5) + 28)
        break
      case "arrow":
        rendered.push(
          <g key={i}>
            <line
              x1={x}
              y1={y + 31}
              x2={x + 28}
              y2={y + 31}
              stroke={item.stroke}
              strokeWidth={1.2}
              strokeDasharray={item.dash}
              markerEnd={`url(#${item.marker})`}
            />
            <text x={x + 36} y={y + 34} fill={skin.muted} fontSize={8.5} fontFamily={skin.sans}>
              {item.label}
            </text>
          </g>,
        )
        x = grid(x + 36 + estText(item.label, 8.5) + 28)
        break
      case "note":
        rendered.push(
          <text key={i} x={x} y={y + 34} fill={skin.muted} fontSize={8.5} fontFamily={skin.sans} fontStyle="italic">
            {item.label}
          </text>,
        )
        x = grid(x + estText(item.label, 8.5) + 28)
        break
      default: {
        const exhaustive: never = item
        throw new Error(`unknown legend item ${String(exhaustive)}`)
      }
    }
  }
  return (
    <g>
      <line x1={40} y1={y} x2={width - 40} y2={y} stroke={skin.inkFaint(0.1)} strokeWidth={0.8} />
      <text x={40} y={y + 16} fill={skin.muted} fontSize={8} fontFamily={skin.mono} letterSpacing="0.18em">
        LEGEND
      </text>
      {rendered}
    </g>
  )
}
