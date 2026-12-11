// The "plain words" box: a tiny client-side parser that turns one line of
// description into a structured diagram document. No API key, no server.

import type {
  ArchDoc,
  ArchEdgeKind,
  ArchNode,
  DiagramType,
  Doc,
  FlowDoc,
  FlowStep,
  OrgDoc,
  OrgRow,
  QuadrantDoc,
  SequenceDoc,
  StepsDoc,
  TimelineDoc,
} from "@/lib/model"
import { presetFor } from "@/lib/model"

export type ParseResult = { ok: true; doc: Doc } | { ok: false; error: string }

const TYPE_KEYWORDS: [RegExp, DiagramType][] = [
  [/^(arch|architecture)\s*:/i, "architecture"],
  [/^(quadrant|2x2|matrix)\s*:/i, "quadrant"],
  [/^(seq|sequence)\s*:/i, "sequence"],
  [/^(timeline)\s*:/i, "timeline"],
  [/^(flow|flowchart)\s*:/i, "flowchart"],
  [/^(org|tree)\s*:/i, "org"],
  [/^(steps|stages)\s*:/i, "steps"],
]

export const EXAMPLES: { label: string; text: string }[] = [
  { label: "Timeline", text: "timeline: 2019 idea, 2021 prototype (first users), 2024 launch!" },
  { label: "Architecture", text: "arch: browser (reader) -> cdn -> app!; app -> parser: parse; app --> presets" },
  { label: "Quadrant", text: "quadrant: ship demo! [high impact, low effort]; rewrite in rust [low impact, high effort]; fix typo [low impact, low effort]; design system [high impact, high effort]" },
  { label: "Sequence", text: "seq: user -> app: click; app -> api: fetch; api => app: data; api --> user: toast" },
  { label: "Flowchart", text: "flow: new idea -> sketch it -> worth sharing? no: keep it private -> polish -> publish" },
  { label: "Org / tree", text: "org: studio > design > type, color; studio > build > parser, renderers" },
  { label: "Steps", text: "steps: describe (plain words), parse, edit, download (svg + html)" },
]

/** `label (sublabel)` → [label, sublabel]; also strips a trailing `!` flag. */
function splitSub(raw: string): { label: string; sublabel: string; flag: boolean } {
  let s = raw.trim()
  let flag = false
  if (s.endsWith("!")) {
    flag = true
    s = s.slice(0, -1).trim()
  }
  const m = s.match(/^(.*?)\s*\(([^)]*)\)\s*$/)
  if (m) return { label: m[1].trim(), sublabel: m[2].trim(), flag }
  return { label: s, sublabel: "", flag }
}

function splitTop(s: string, seps: string[]): string[] {
  // split on any of `seps` when not inside () or []
  const out: string[] = []
  let depth = 0
  let cur = ""
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1)
    if (depth === 0 && seps.includes(ch)) {
      if (cur.trim()) out.push(cur.trim())
      cur = ""
    } else {
      cur += ch
    }
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

function cap(s: string): string {
  return s.length > 0 ? s[0].toUpperCase() + s.slice(1) : s
}

// ---- per-type parsers -------------------------------------------------------

function parseTimeline(body: string, base: TimelineDoc): TimelineDoc {
  const parts = splitTop(body, [",", ";"])
  if (parts.length === 0) throw new Error("Give me at least one event, e.g. “idea, prototype, launch”.")
  let anyMajor = false
  const events = parts.map((p) => {
    const { label, sublabel, flag } = splitSub(p)
    const words = label.split(/\s+/)
    let date = ""
    let rest = label
    if (words.length > 1 && /[0-9]/.test(words[0])) {
      date = words[0]
      rest = words.slice(1).join(" ")
    }
    if (flag) anyMajor = true
    return { date, label: cap(rest), sublabel, major: flag }
  })
  if (!anyMajor && events.length > 0) events[events.length - 1].major = true
  events.forEach((e, i) => {
    if (!e.date) e.date = `Step ${i + 1}`
  })
  return { ...base, type: "timeline", events }
}

function parseSteps(body: string, base: StepsDoc): StepsDoc {
  const parts = splitTop(body, [",", ";"]).flatMap((p) => p.split("->"))
  const items = parts
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const { label, sublabel } = splitSub(p)
      return { label: cap(label), sublabel }
    })
  if (items.length === 0) throw new Error("Give me at least one step, e.g. “idea, prototype, launch”.")
  return { ...base, type: "steps", items }
}

function parseFlow(body: string, base: FlowDoc): FlowDoc {
  const segs = body
    .split("->")
    .map((s) => s.trim())
    .filter(Boolean)
  if (segs.length < 2) throw new Error("Chain at least two steps with “->”, e.g. “idea -> ship it”.")
  const steps: FlowStep[] = segs.map((seg, i) => {
    const qm = seg.match(/^(.*\?)\s*(?:no\s*:\s*(.*))?$/i)
    if (qm) {
      return { kind: "decision" as const, label: cap(qm[1].trim()), no: cap((qm[2] ?? "").trim()) }
    }
    const kind = i === 0 ? ("start" as const) : i === segs.length - 1 ? ("end" as const) : ("step" as const)
    return { kind, label: cap(seg), no: "" }
  })
  return { ...base, type: "flowchart", steps }
}

function archEdgeKind(op: string): ArchEdgeKind {
  if (op === "=>") return "accent"
  if (op === "-->") return "return"
  return "flow"
}

function parseArch(body: string, base: ArchDoc): ArchDoc {
  const statements = splitTop(body, [";", "\n"])
  const nodes: ArchNode[] = []
  const edges: ArchDoc["edges"] = []
  const idByLabel = new Map<string, string>()
  const focalMarked = new Set<string>()

  const ensureNode = (raw: string): string => {
    const { label, sublabel, flag } = splitSub(raw)
    const key = label.toLowerCase()
    let id = idByLabel.get(key)
    if (!id) {
      id = `n${nodes.length + 1}`
      idByLabel.set(key, id)
      nodes.push({ id, label: cap(label), sublabel, role: "backend" })
    } else if (sublabel) {
      const n = nodes.find((x) => x.id === id)
      if (n && !n.sublabel) n.sublabel = sublabel
    }
    if (flag) focalMarked.add(id)
    return id
  }

  for (const st of statements) {
    // optional trailing “: LABEL” applies to the last edge in the chain
    const labelMatch = st.match(/^(.*?):\s*([^:()[\]]+)$/)
    const chain = (labelMatch ? labelMatch[1] : st).trim()
    const edgeLabel = labelMatch ? labelMatch[2].trim().toUpperCase() : ""
    const tokens = chain.split(/(-->|=>|->)/).map((t) => t.trim())
    if (tokens.length === 1 && tokens[0]) {
      ensureNode(tokens[0])
      continue
    }
    for (let i = 0; i + 2 < tokens.length + 1; i += 2) {
      const from = tokens[i]
      const op = tokens[i + 1]
      const to = tokens[i + 2]
      if (!from || !op || !to) break
      const fromId = ensureNode(from)
      const toId = ensureNode(to)
      const last = i + 2 >= tokens.length - 1
      edges.push({ from: fromId, to: toId, label: last ? edgeLabel : "", kind: archEdgeKind(op) })
    }
  }
  if (nodes.length === 0) throw new Error("Connect boxes with “->”, e.g. “frontend -> api -> db”.")

  // roles: marked focal wins; otherwise first node external, pure sinks store
  const hasOutgoing = new Set(edges.map((e) => e.from))
  nodes.forEach((n, i) => {
    if (focalMarked.has(n.id)) n.role = "focal"
    else if (i === 0) n.role = "external"
    else if (!hasOutgoing.has(n.id)) n.role = "store"
  })
  if (focalMarked.size === 0) {
    // most-connected node becomes focal
    const score = new Map<string, number>()
    for (const e of edges) {
      score.set(e.from, (score.get(e.from) ?? 0) + 1)
      score.set(e.to, (score.get(e.to) ?? 0) + 1)
    }
    const top = [...score.entries()].sort((a, b) => b[1] - a[1])[0]
    const node = top ? nodes.find((n) => n.id === top[0]) : undefined
    if (node && node.role === "backend") node.role = "focal"
  }
  return { ...base, type: "architecture", nodes, edges }
}

function parseSequence(body: string, base: SequenceDoc): SequenceDoc {
  const statements = splitTop(body, [";", "\n"])
  const actors: SequenceDoc["actors"] = []
  const messages: SequenceDoc["messages"] = []
  const idByLabel = new Map<string, string>()

  const ensureActor = (raw: string): string => {
    const { label, sublabel } = splitSub(raw)
    const key = label.toLowerCase()
    let id = idByLabel.get(key)
    if (!id) {
      id = `a${actors.length + 1}`
      idByLabel.set(key, id)
      actors.push({ id, label: cap(label), sublabel })
    }
    return id
  }

  for (const st of statements) {
    const m = st.match(/^(.+?)(-->|=>|->)(.+?)(?::\s*(.*))?$/)
    if (!m) {
      if (st.trim()) ensureActor(st)
      continue
    }
    const from = ensureActor(m[1])
    const to = ensureActor(m[3])
    const op = m[2]
    const kind = op === "=>" ? ("accent" as const) : op === "-->" ? ("return" as const) : ("call" as const)
    messages.push({ from, to, label: (m[4] ?? "").trim(), kind })
  }
  if (actors.length < 2 || messages.length === 0) {
    throw new Error("Write messages like “user -> api: fetch; api --> user: data”.")
  }
  return { ...base, type: "sequence", actors, messages }
}

function parseQuadrant(body: string, base: QuadrantDoc): QuadrantDoc {
  const parts = splitTop(body, [";"]).flatMap((p) => (p.includes("[") || p.includes("@") ? [p] : splitTop(p, [","])))
  if (parts.length === 0) throw new Error("List items like “fix login! [high impact, low effort]”.")

  const axisWord = (phrase: string, lowLabel: string, highLabel: string): number | undefined => {
    const p = phrase.toLowerCase()
    const axisTokens = `${lowLabel} ${highLabel}`.toLowerCase().split(/\s+/)
    if (!axisTokens.some((t) => t.length > 2 && p.includes(t))) return undefined
    if (p.includes("high")) return 78
    if (p.includes("low")) return 22
    if (p.includes("mid")) return 50
    return undefined
  }

  const items = parts.map((p, i) => {
    let label = p.trim()
    let x: number | undefined
    let y: number | undefined
    let focal = false

    const bracket = label.match(/^(.*?)\s*\[([^\]]*)\]\s*$/)
    const at = label.match(/^(.*?)\s*@\s*(\d+)\s*,\s*(\d+)\s*$/)
    if (at) {
      label = at[1]
      x = Math.min(100, parseInt(at[2], 10))
      y = Math.min(100, parseInt(at[3], 10))
    } else if (bracket) {
      label = bracket[1]
      const phrases = bracket[2].split(",").map((s) => s.trim())
      const nums = bracket[2].match(/^\s*(\d+)\s*,\s*(\d+)\s*$/)
      if (nums) {
        x = Math.min(100, parseInt(nums[1], 10))
        y = Math.min(100, parseInt(nums[2], 10))
      } else {
        for (const phrase of phrases) {
          const vy = axisWord(phrase, base.yLow, base.yHigh)
          const vx = axisWord(phrase, base.xLow, base.xHigh)
          if (vy !== undefined && y === undefined && /impact|value|reward|urgen/i.test(phrase)) y = vy
          else if (vx !== undefined && x === undefined) x = vx
          else if (vy !== undefined && y === undefined) y = vy
        }
      }
    }
    const sub = splitSub(label)
    label = sub.label
    focal = sub.flag

    // spread unplaced items so nothing stacks
    if (x === undefined) x = 18 + ((i * 23) % 64)
    if (y === undefined) y = 24 + ((i * 31) % 56)
    return { label: cap(label), x, y, focal }
  })

  if (!items.some((it) => it.focal)) items[0].focal = true
  return { ...base, type: "quadrant", items }
}

function parseOrg(body: string, base: OrgDoc): OrgDoc {
  const statements = splitTop(body, [";", "\n"])
  if (statements.length === 0) throw new Error("Write paths like “ceo > design > brand, web”.")
  const rows: OrgRow[] = []

  const findRow = (depth: number, label: string): number => {
    // find an existing row at (depth,label) whose subtree we can extend
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i].depth < depth) break
      if (rows[i].depth === depth && rows[i].label.toLowerCase() === label.toLowerCase()) return i
    }
    return -1
  }

  for (const st of statements) {
    const segs = st.split(">").map((s) => s.trim()).filter(Boolean)
    segs.forEach((seg, depth) => {
      const leaves = depth === segs.length - 1 ? splitTop(seg, [","]) : [seg]
      for (const leaf of leaves) {
        const { label, sublabel } = splitSub(leaf)
        if (findRow(depth, label) === -1 || depth === segs.length - 1) {
          if (findRow(depth, label) === -1) {
            rows.push({ depth, label: cap(label), sublabel })
          }
        }
      }
    })
  }
  if (rows.length === 0) throw new Error("Write paths like “ceo > design > brand, web”.")
  return { ...base, type: "org", rows }
}

// ---- entry ------------------------------------------------------------------

export function parsePlainWords(input: string, currentType: DiagramType): ParseResult {
  const trimmed = input.trim()
  if (!trimmed) return { ok: false, error: "Type a description first." }

  let type = currentType
  let body = trimmed
  for (const [re, t] of TYPE_KEYWORDS) {
    const m = trimmed.match(re)
    if (m) {
      type = t
      body = trimmed.slice(m[0].length).trim()
      break
    }
  }

  try {
    const doc = parseBody(type, body)
    return { ok: true, doc: { ...doc, title: autoTitle(doc) } as Doc }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

function parseBody(type: DiagramType, body: string): Doc {
  switch (type) {
    case "timeline":
      return parseTimeline(body, presetFor("timeline") as TimelineDoc)
    case "steps":
      return parseSteps(body, presetFor("steps") as StepsDoc)
    case "flowchart":
      return parseFlow(body, presetFor("flowchart") as FlowDoc)
    case "architecture":
      return parseArch(body, presetFor("architecture") as ArchDoc)
    case "sequence":
      return parseSequence(body, presetFor("sequence") as SequenceDoc)
    case "quadrant":
      return parseQuadrant(body, presetFor("quadrant") as QuadrantDoc)
    case "org":
      return parseOrg(body, presetFor("org") as OrgDoc)
    default: {
      const exhaustive: never = type
      throw new Error(`unknown type ${String(exhaustive)}`)
    }
  }
}

function autoTitle(doc: Doc): string {
  switch (doc.type) {
    case "timeline": {
      const e = doc.events
      return e.length > 1 ? `${e[0].label} → ${e[e.length - 1].label}` : e[0]?.label || doc.title
    }
    case "steps": {
      const s = doc.items
      return s.length > 1 ? `${s[0].label} → ${s[s.length - 1].label}` : s[0]?.label || doc.title
    }
    case "flowchart": {
      const s = doc.steps
      return s.length > 1 ? `${s[0].label} → ${s[s.length - 1].label}` : doc.title
    }
    case "architecture": {
      const focal = doc.nodes.find((n) => n.role === "focal")
      return `${focal?.label ?? doc.nodes[0].label}, end to end`
    }
    case "sequence": {
      const a = doc.actors
      return a.length > 1 ? `${a[0].label} ↔ ${a[a.length - 1].label}` : doc.title
    }
    case "quadrant":
      return `${cap(doc.yHigh.replace(/high\s*/i, ""))} × ${cap(doc.xHigh.replace(/high\s*/i, ""))}`.trim()
    case "org":
      return doc.rows.length > 0 ? `${doc.rows[0].label}, top down` : doc.title
    default: {
      const exhaustive: never = doc
      throw new Error(`unknown doc ${String(exhaustive)}`)
    }
  }
}
