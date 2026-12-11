// Document model: one small editable structure per diagram type.

export type DiagramType =
  | "architecture"
  | "quadrant"
  | "sequence"
  | "timeline"
  | "flowchart"
  | "org"
  | "steps"

export const DIAGRAM_TYPES: { id: DiagramType; name: string; blurb: string }[] = [
  { id: "architecture", name: "Architecture", blurb: "Boxes and arrows, one focal system" },
  { id: "quadrant", name: "Quadrant 2×2", blurb: "Impact × effort and friends" },
  { id: "sequence", name: "Sequence", blurb: "Actors, lifelines, messages" },
  { id: "timeline", name: "Timeline", blurb: "Events on a baseline" },
  { id: "flowchart", name: "Flowchart", blurb: "Steps and yes/no decisions" },
  { id: "org", name: "Org / tree", blurb: "Hierarchy, top down" },
  { id: "steps", name: "Steps", blurb: "Numbered stages, left to right" },
]

// ---- architecture ----------------------------------------------------------

export type ArchRole = "focal" | "backend" | "store" | "external" | "input"
export type ArchEdgeKind = "flow" | "link" | "accent" | "return"

export interface ArchNode {
  id: string
  label: string
  sublabel: string
  role: ArchRole
}

export interface ArchEdge {
  from: string
  to: string
  label: string
  kind: ArchEdgeKind
}

export interface ArchDoc {
  type: "architecture"
  title: string
  nodes: ArchNode[]
  edges: ArchEdge[]
}

// ---- quadrant --------------------------------------------------------------

export interface QuadrantItem {
  label: string
  /** 0..100 along the x axis (low → high) */
  x: number
  /** 0..100 along the y axis (low → high) */
  y: number
  focal: boolean
}

export interface QuadrantDoc {
  type: "quadrant"
  title: string
  xLow: string
  xHigh: string
  yLow: string
  yHigh: string
  /** corner labels: [top-left, top-right, bottom-left, bottom-right] */
  corners: [string, string, string, string]
  items: QuadrantItem[]
}

// ---- sequence --------------------------------------------------------------

export type SeqKind = "call" | "return" | "accent"

export interface SeqActor {
  id: string
  label: string
  sublabel: string
}

export interface SeqMessage {
  from: string
  to: string
  label: string
  kind: SeqKind
}

export interface SequenceDoc {
  type: "sequence"
  title: string
  actors: SeqActor[]
  messages: SeqMessage[]
}

// ---- timeline --------------------------------------------------------------

export interface TimelineEvent {
  date: string
  label: string
  sublabel: string
  major: boolean
}

export interface TimelineDoc {
  type: "timeline"
  title: string
  events: TimelineEvent[]
}

// ---- flowchart -------------------------------------------------------------

export type FlowKind = "start" | "step" | "decision" | "end"

export interface FlowStep {
  kind: FlowKind
  label: string
  /** decision only: where the NO branch exits to (a terminal label) */
  no: string
}

export interface FlowDoc {
  type: "flowchart"
  title: string
  steps: FlowStep[]
}

// ---- org chart -------------------------------------------------------------

export interface OrgRow {
  depth: number
  label: string
  sublabel: string
}

export interface OrgDoc {
  type: "org"
  title: string
  rows: OrgRow[]
}

// ---- steps -----------------------------------------------------------------

export interface StepItem {
  label: string
  sublabel: string
}

export interface StepsDoc {
  type: "steps"
  title: string
  items: StepItem[]
}

export type Doc =
  | ArchDoc
  | QuadrantDoc
  | SequenceDoc
  | TimelineDoc
  | FlowDoc
  | OrgDoc
  | StepsDoc

// ---- presets ---------------------------------------------------------------

export const PRESETS: Record<DiagramType, Doc> = {
  architecture: {
    type: "architecture",
    title: "Diagram Studio, in production",
    nodes: [
      { id: "n1", label: "Reader", sublabel: "Browser", role: "external" },
      { id: "n2", label: "GitHub Pages", sublabel: "static CDN", role: "input" },
      { id: "n3", label: "Diagram Studio", sublabel: "React + SVG", role: "focal" },
      { id: "n4", label: "Parser", sublabel: "plain words → doc", role: "backend" },
      { id: "n5", label: "Presets", sublabel: "seven documents", role: "store" },
    ],
    edges: [
      { from: "n1", to: "n2", label: "HTTPS", kind: "link" },
      { from: "n2", to: "n3", label: "STATIC", kind: "accent" },
      { from: "n3", to: "n4", label: "PARSE", kind: "flow" },
      { from: "n3", to: "n5", label: "LOAD", kind: "return" },
    ],
  },
  quadrant: {
    type: "quadrant",
    title: "Side projects · Impact × Effort",
    xLow: "low effort",
    xHigh: "high effort",
    yLow: "low impact",
    yHigh: "high impact",
    corners: ["DO FIRST", "MAJOR PROJECTS", "QUICK WINS", "AVOID"],
    items: [
      { label: "Ship the demo", x: 22, y: 82, focal: true },
      { label: "Write the README", x: 12, y: 64, focal: false },
      { label: "Dark mode", x: 34, y: 70, focal: false },
      { label: "All 54 diagram types", x: 86, y: 76, focal: false },
      { label: "Fix footer link", x: 14, y: 28, focal: false },
      { label: "Tweak easing curves", x: 36, y: 16, focal: false },
      { label: "Rewrite in Rust", x: 82, y: 22, focal: false },
      { label: "Custom font loader", x: 64, y: 34, focal: false },
    ],
  },
  sequence: {
    type: "sequence",
    title: "Plain words become a diagram",
    actors: [
      { id: "a1", label: "You", sublabel: "keyboard" },
      { id: "a2", label: "Parser", sublabel: "client-side" },
      { id: "a3", label: "Editor", sublabel: "doc state" },
      { id: "a4", label: "SVG", sublabel: "renderer" },
    ],
    messages: [
      { from: "a1", to: "a2", label: "timeline: idea, launch", kind: "call" },
      { from: "a2", to: "a3", label: "structured doc", kind: "call" },
      { from: "a3", to: "a4", label: "render", kind: "accent" },
      { from: "a4", to: "a1", label: "fresh diagram", kind: "return" },
      { from: "a1", to: "a3", label: "tweak a label", kind: "call" },
      { from: "a3", to: "a4", label: "re-render", kind: "accent" },
    ],
  },
  timeline: {
    type: "timeline",
    title: "A demo, start to finish",
    events: [
      { date: "09:00", label: "Read the skill", sublabel: "style-guide.md", major: false },
      { date: "10:30", label: "Plan", sublabel: "PLAN.md first", major: false },
      { date: "12:00", label: "Seven renderers", sublabel: "pure SVG", major: false },
      { date: "15:00", label: "Plain-words parser", sublabel: "no API key", major: true },
      { date: "17:30", label: "Ship it", sublabel: "GitHub Pages", major: true },
    ],
  },
  flowchart: {
    type: "flowchart",
    title: "Should this be a diagram?",
    steps: [
      { kind: "start", label: "An idea appears", no: "" },
      { kind: "step", label: "Say it in plain words", no: "" },
      { kind: "decision", label: "More than three parts?", no: "Keep it as a sentence" },
      { kind: "decision", label: "Do relationships matter?", no: "Make it a list" },
      { kind: "end", label: "Draw the diagram", no: "" },
    ],
  },
  org: {
    type: "org",
    title: "Diagram Studio, by module",
    rows: [
      { depth: 0, label: "App", sublabel: "one page" },
      { depth: 1, label: "Canvas", sublabel: "live SVG" },
      { depth: 2, label: "Renderers", sublabel: "7 types" },
      { depth: 2, label: "Skin", sublabel: "tokens" },
      { depth: 1, label: "Editor", sublabel: "side panel" },
      { depth: 2, label: "Fields", sublabel: "labels, values" },
      { depth: 2, label: "Plain words", sublabel: "parser" },
      { depth: 1, label: "Export", sublabel: "SVG · HTML" },
    ],
  },
  steps: {
    type: "steps",
    title: "From words to wall art",
    items: [
      { label: "Describe", sublabel: "plain words" },
      { label: "Parse", sublabel: "client-side" },
      { label: "Edit", sublabel: "side panel" },
      { label: "Restyle", sublabel: "your brand" },
      { label: "Download", sublabel: "SVG · HTML" },
    ],
  },
}

export function presetFor(type: DiagramType): Doc {
  return structuredClone(PRESETS[type])
}
