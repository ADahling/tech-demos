import type { ReactNode } from "react"

import { Defs, estText, grid, LegendStrip, NodeBox, Paper } from "@/diagrams/primitives"
import type { OrgDoc, OrgRow } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

interface TreeNode {
  label: string
  sublabel: string
  depth: number
  children: TreeNode[]
}

export function rowsToForest(rows: OrgRow[]): TreeNode[] {
  const forest: TreeNode[] = []
  const stack: TreeNode[] = []
  for (const row of rows) {
    const node: TreeNode = { label: row.label, sublabel: row.sublabel, depth: row.depth, children: [] }
    while (stack.length > 0 && stack[stack.length - 1].depth >= row.depth) stack.pop()
    if (stack.length === 0) forest.push(node)
    else stack[stack.length - 1].children.push(node)
    stack.push(node)
  }
  return forest
}

function leafCount(n: TreeNode): number {
  if (n.children.length === 0) return 1
  return n.children.reduce((acc, c) => acc + leafCount(c), 0)
}

function maxDepth(n: TreeNode): number {
  if (n.children.length === 0) return 0
  return 1 + Math.max(...n.children.map(maxDepth))
}

const NODE_H = 56
const LEVEL_H = 108
const TOP = 48

export function OrgChartSvg({ doc, skin }: { doc: OrgDoc; skin: Skin }) {
  const forest = rowsToForest(doc.rows)
  const totalLeaves = Math.max(
    forest.reduce((acc, r) => acc + leafCount(r), 0),
    1,
  )
  const slotW = Math.max(
    152,
    grid(
      Math.max(...doc.rows.map((r) => estText(r.label, 12) + 48), 120) + 16,
    ),
  )
  const width = Math.max(960, totalLeaves * slotW + 80)
  const originX = (width - totalLeaves * slotW) / 2

  const boxes: ReactNode[] = []
  const links: ReactNode[] = []
  let key = 0

  const place = (node: TreeNode, leafStart: number, depth: number): number => {
    const leaves = leafCount(node)
    const cx = grid(originX + (leafStart + leaves / 2) * slotW)
    const y = TOP + depth * LEVEL_H
    const w = Math.min(slotW - 16, Math.max(120, grid(estText(node.label, 12) + 48)))
    boxes.push(
      <NodeBox
        key={`b${key++}`}
        skin={skin}
        x={cx - w / 2}
        y={y}
        w={w}
        h={NODE_H}
        label={node.label}
        sublabel={node.sublabel || undefined}
        role={depth === 0 ? "focal" : node.children.length > 0 ? "backend" : "store"}
        tag={depth === 0 ? "ROOT" : node.children.length > 0 ? "TEAM" : "LEAF"}
      />,
    )
    let cursor = leafStart
    const busY = y + NODE_H + (LEVEL_H - NODE_H) / 2
    for (const child of node.children) {
      const childLeaves = leafCount(child)
      const childCx = grid(originX + (cursor + childLeaves / 2) * slotW)
      links.push(
        <path
          key={`l${key++}`}
          d={`M ${cx},${y + NODE_H} V ${busY} H ${childCx} V ${y + LEVEL_H}`}
          fill="none"
          stroke={skin.inkFaint(0.35)}
          strokeWidth={1}
        />,
      )
      place(child, cursor, depth + 1)
      cursor += childLeaves
    }
    return leaves
  }

  let offset = 0
  for (const root of forest) {
    offset += place(root, offset, 0)
  }

  const depths = forest.length > 0 ? Math.max(...forest.map(maxDepth)) : 0
  const contentBottom = TOP + depths * LEVEL_H + NODE_H
  const legendY = contentBottom + 44
  const height = legendY + 48

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="ds-title ds-desc"
    >
      <title id="ds-title">{doc.title}</title>
      <desc id="ds-desc">Tree with {doc.rows.length} nodes, {depths + 1} levels.</desc>
      <Defs skin={skin} />
      <Paper skin={skin} />
      {links}
      {boxes}
      <LegendStrip
        skin={skin}
        y={legendY}
        width={width}
        items={[
          { kind: "box", fill: skin.accentTint, stroke: skin.accent, label: "Root" },
          { kind: "box", fill: skin.nodeFill, stroke: skin.ink, label: "Branch" },
          { kind: "box", fill: skin.inkFaint(0.05), stroke: skin.muted, label: "Leaf" },
          { kind: "note", label: "Width follows the leaves beneath." },
        ]}
      />
    </svg>
  )
}
