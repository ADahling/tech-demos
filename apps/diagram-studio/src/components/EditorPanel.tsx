import { Minus, Plus } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import type {
  ArchDoc,
  ArchEdgeKind,
  ArchRole,
  Doc,
  FlowDoc,
  FlowKind,
  OrgDoc,
  QuadrantDoc,
  SeqKind,
  SequenceDoc,
  StepsDoc,
  TimelineDoc,
} from "@/lib/model"

interface EditorProps<D extends Doc> {
  doc: D
  onChange: (doc: D) => void
}

function update<D extends Doc, K extends keyof D>(doc: D, key: K, value: D[K]): D {
  return { ...doc, [key]: value }
}

function patchAt<T>(list: T[], i: number, patch: Partial<T>): T[] {
  return list.map((item, j) => (j === i ? { ...item, ...patch } : item))
}

function removeAt<T>(list: T[], i: number): T[] {
  return list.filter((_, j) => j !== i)
}

function RowShell({ children, onRemove }: { children: ReactNode; onRemove: () => void }) {
  return (
    <div className="group flex items-start gap-1.5 rounded-lg border border-border/60 bg-card p-2">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">{children}</div>
      <Button
        variant="ghost"
        size="icon-sm"
        className="shrink-0 text-muted-foreground opacity-40 transition-opacity group-hover:opacity-100"
        onClick={onRemove}
        aria-label="Remove"
      >
        <Minus />
      </Button>
    </div>
  )
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" className="w-full" onClick={onClick}>
      <Plus /> {label}
    </Button>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 mb-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase first:mt-0">
      {children}
    </p>
  )
}

function TitleField({ doc, onChange }: EditorProps<Doc>) {
  return (
    <div className="flex flex-col gap-1.5">
      <SectionLabel>Title</SectionLabel>
      <Input value={doc.title} onChange={(e) => onChange(update(doc, "title", e.target.value))} />
    </div>
  )
}

// ---- architecture -----------------------------------------------------------

const ROLES: { value: ArchRole; label: string }[] = [
  { value: "focal", label: "Focal" },
  { value: "backend", label: "Service" },
  { value: "store", label: "Store" },
  { value: "external", label: "External" },
  { value: "input", label: "Edge / input" },
]

const EDGE_KINDS: { value: ArchEdgeKind; label: string }[] = [
  { value: "flow", label: "Flow" },
  { value: "link", label: "Request" },
  { value: "accent", label: "Primary" },
  { value: "return", label: "Return" },
]

function ArchEditor({ doc, onChange }: EditorProps<ArchDoc>) {
  const nodeName = (id: string) => doc.nodes.find((n) => n.id === id)?.label ?? id
  return (
    <>
      <SectionLabel>Nodes</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.nodes.map((n, i) => (
          <RowShell
            key={n.id}
            onRemove={() =>
              onChange({
                ...doc,
                nodes: removeAt(doc.nodes, i),
                edges: doc.edges.filter((e) => e.from !== n.id && e.to !== n.id),
              })
            }
          >
            <div className="flex gap-1.5">
              <Input
                className="flex-1"
                value={n.label}
                placeholder="Label"
                onChange={(e) => onChange({ ...doc, nodes: patchAt(doc.nodes, i, { label: e.target.value }) })}
              />
              <Select
                value={n.role}
                onValueChange={(v) => onChange({ ...doc, nodes: patchAt(doc.nodes, i, { role: v as ArchRole }) })}
              >
                <SelectTrigger size="sm" className="w-[108px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input
              value={n.sublabel}
              placeholder="Sublabel (mono)"
              onChange={(e) => onChange({ ...doc, nodes: patchAt(doc.nodes, i, { sublabel: e.target.value }) })}
            />
          </RowShell>
        ))}
        <AddButton
          label="Add node"
          onClick={() =>
            onChange({
              ...doc,
              nodes: [
                ...doc.nodes,
                { id: `n${Date.now()}`, label: `Node ${doc.nodes.length + 1}`, sublabel: "", role: "backend" },
              ],
            })
          }
        />
      </div>

      <SectionLabel>Edges</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.edges.map((e, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, edges: removeAt(doc.edges, i) })}>
            <div className="flex items-center gap-1.5">
              <Select
                value={e.from}
                onValueChange={(v) => onChange({ ...doc, edges: patchAt(doc.edges, i, { from: v as string }) })}
              >
                <SelectTrigger size="sm" className="min-w-0 flex-1">
                  <SelectValue>{nodeName(e.from)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {doc.nodes.map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {n.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-muted-foreground">→</span>
              <Select
                value={e.to}
                onValueChange={(v) => onChange({ ...doc, edges: patchAt(doc.edges, i, { to: v as string }) })}
              >
                <SelectTrigger size="sm" className="min-w-0 flex-1">
                  <SelectValue>{nodeName(e.to)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {doc.nodes.map((n) => (
                    <SelectItem key={n.id} value={n.id}>
                      {n.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-1.5">
              <Input
                className="flex-1"
                value={e.label}
                placeholder="Label (mono, short)"
                onChange={(ev) =>
                  onChange({ ...doc, edges: patchAt(doc.edges, i, { label: ev.target.value.toUpperCase() }) })
                }
              />
              <Select
                value={e.kind}
                onValueChange={(v) => onChange({ ...doc, edges: patchAt(doc.edges, i, { kind: v as ArchEdgeKind }) })}
              >
                <SelectTrigger size="sm" className="w-[96px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EDGE_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add edge"
          onClick={() => {
            if (doc.nodes.length < 2) return
            onChange({
              ...doc,
              edges: [...doc.edges, { from: doc.nodes[0].id, to: doc.nodes[1].id, label: "", kind: "flow" }],
            })
          }}
        />
      </div>
    </>
  )
}

// ---- quadrant ---------------------------------------------------------------

function QuadrantEditor({ doc, onChange }: EditorProps<QuadrantDoc>) {
  return (
    <>
      <SectionLabel>Axes</SectionLabel>
      <div className="grid grid-cols-2 gap-1.5">
        <Input value={doc.yHigh} onChange={(e) => onChange(update(doc, "yHigh", e.target.value))} placeholder="y high" />
        <Input value={doc.yLow} onChange={(e) => onChange(update(doc, "yLow", e.target.value))} placeholder="y low" />
        <Input value={doc.xLow} onChange={(e) => onChange(update(doc, "xLow", e.target.value))} placeholder="x low" />
        <Input value={doc.xHigh} onChange={(e) => onChange(update(doc, "xHigh", e.target.value))} placeholder="x high" />
      </div>
      <SectionLabel>Corner labels</SectionLabel>
      <div className="grid grid-cols-2 gap-1.5">
        {doc.corners.map((c, i) => (
          <Input
            key={i}
            value={c}
            onChange={(e) => {
              const corners = [...doc.corners] as QuadrantDoc["corners"]
              corners[i] = e.target.value
              onChange(update(doc, "corners", corners))
            }}
          />
        ))}
      </div>
      <SectionLabel>Items</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.items.map((item, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, items: removeAt(doc.items, i) })}>
            <div className="flex items-center gap-2">
              <Input
                className="flex-1"
                value={item.label}
                onChange={(e) => onChange({ ...doc, items: patchAt(doc.items, i, { label: e.target.value }) })}
              />
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Focal
                <Switch
                  size="sm"
                  checked={item.focal}
                  onCheckedChange={(v) => onChange({ ...doc, items: patchAt(doc.items, i, { focal: v }) })}
                />
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-8 font-mono text-[10px] text-muted-foreground">x·{item.x}</span>
              <Slider
                value={[item.x]}
                min={0}
                max={100}
                onValueChange={(v) =>
                  onChange({ ...doc, items: patchAt(doc.items, i, { x: Array.isArray(v) ? v[0] : v }) })
                }
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-8 font-mono text-[10px] text-muted-foreground">y·{item.y}</span>
              <Slider
                value={[item.y]}
                min={0}
                max={100}
                onValueChange={(v) =>
                  onChange({ ...doc, items: patchAt(doc.items, i, { y: Array.isArray(v) ? v[0] : v }) })
                }
              />
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add item"
          onClick={() =>
            onChange({ ...doc, items: [...doc.items, { label: `Item ${doc.items.length + 1}`, x: 50, y: 50, focal: false }] })
          }
        />
      </div>
    </>
  )
}

// ---- sequence ---------------------------------------------------------------

const SEQ_KINDS: { value: SeqKind; label: string }[] = [
  { value: "call", label: "Call" },
  { value: "accent", label: "Primary" },
  { value: "return", label: "Return" },
]

function SequenceEditor({ doc, onChange }: EditorProps<SequenceDoc>) {
  const actorName = (id: string) => doc.actors.find((a) => a.id === id)?.label ?? id
  return (
    <>
      <SectionLabel>Actors</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.actors.map((a, i) => (
          <RowShell
            key={a.id}
            onRemove={() =>
              onChange({
                ...doc,
                actors: removeAt(doc.actors, i),
                messages: doc.messages.filter((m) => m.from !== a.id && m.to !== a.id),
              })
            }
          >
            <div className="flex gap-1.5">
              <Input
                className="flex-1"
                value={a.label}
                placeholder="Actor"
                onChange={(e) => onChange({ ...doc, actors: patchAt(doc.actors, i, { label: e.target.value }) })}
              />
              <Input
                className="flex-1"
                value={a.sublabel}
                placeholder="Sublabel"
                onChange={(e) => onChange({ ...doc, actors: patchAt(doc.actors, i, { sublabel: e.target.value }) })}
              />
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add actor"
          onClick={() =>
            onChange({
              ...doc,
              actors: [...doc.actors, { id: `a${Date.now()}`, label: `Actor ${doc.actors.length + 1}`, sublabel: "" }],
            })
          }
        />
      </div>
      <SectionLabel>Messages (top to bottom)</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.messages.map((m, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, messages: removeAt(doc.messages, i) })}>
            <div className="flex items-center gap-1.5">
              <Select
                value={m.from}
                onValueChange={(v) => onChange({ ...doc, messages: patchAt(doc.messages, i, { from: v as string }) })}
              >
                <SelectTrigger size="sm" className="min-w-0 flex-1">
                  <SelectValue>{actorName(m.from)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {doc.actors.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-muted-foreground">→</span>
              <Select
                value={m.to}
                onValueChange={(v) => onChange({ ...doc, messages: patchAt(doc.messages, i, { to: v as string }) })}
              >
                <SelectTrigger size="sm" className="min-w-0 flex-1">
                  <SelectValue>{actorName(m.to)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {doc.actors.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-1.5">
              <Input
                className="flex-1"
                value={m.label}
                placeholder="Message"
                onChange={(e) => onChange({ ...doc, messages: patchAt(doc.messages, i, { label: e.target.value }) })}
              />
              <Select
                value={m.kind}
                onValueChange={(v) => onChange({ ...doc, messages: patchAt(doc.messages, i, { kind: v as SeqKind }) })}
              >
                <SelectTrigger size="sm" className="w-[96px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEQ_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add message"
          onClick={() => {
            if (doc.actors.length < 2) return
            onChange({
              ...doc,
              messages: [...doc.messages, { from: doc.actors[0].id, to: doc.actors[1].id, label: "", kind: "call" }],
            })
          }}
        />
      </div>
    </>
  )
}

// ---- timeline ---------------------------------------------------------------

function TimelineEditor({ doc, onChange }: EditorProps<TimelineDoc>) {
  return (
    <>
      <SectionLabel>Events (left to right)</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.events.map((e, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, events: removeAt(doc.events, i) })}>
            <div className="flex gap-1.5">
              <Input
                className="w-24"
                value={e.date}
                placeholder="Date"
                onChange={(ev) => onChange({ ...doc, events: patchAt(doc.events, i, { date: ev.target.value }) })}
              />
              <Input
                className="flex-1"
                value={e.label}
                placeholder="Event"
                onChange={(ev) => onChange({ ...doc, events: patchAt(doc.events, i, { label: ev.target.value }) })}
              />
            </div>
            <div className="flex items-center gap-2">
              <Input
                className="flex-1"
                value={e.sublabel}
                placeholder="Sublabel"
                onChange={(ev) => onChange({ ...doc, events: patchAt(doc.events, i, { sublabel: ev.target.value }) })}
              />
              <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Major
                <Switch
                  size="sm"
                  checked={e.major}
                  onCheckedChange={(v) => onChange({ ...doc, events: patchAt(doc.events, i, { major: v }) })}
                />
              </Label>
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add event"
          onClick={() =>
            onChange({
              ...doc,
              events: [...doc.events, { date: "", label: `Event ${doc.events.length + 1}`, sublabel: "", major: false }],
            })
          }
        />
      </div>
    </>
  )
}

// ---- flowchart --------------------------------------------------------------

const FLOW_KINDS: { value: FlowKind; label: string }[] = [
  { value: "start", label: "Start" },
  { value: "step", label: "Step" },
  { value: "decision", label: "Decision" },
  { value: "end", label: "End" },
]

function FlowEditor({ doc, onChange }: EditorProps<FlowDoc>) {
  return (
    <>
      <SectionLabel>Steps (top to bottom)</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.steps.map((s, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, steps: removeAt(doc.steps, i) })}>
            <div className="flex gap-1.5">
              <Select
                value={s.kind}
                onValueChange={(v) => onChange({ ...doc, steps: patchAt(doc.steps, i, { kind: v as FlowKind }) })}
              >
                <SelectTrigger size="sm" className="w-[104px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FLOW_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                className="flex-1"
                value={s.label}
                onChange={(e) => onChange({ ...doc, steps: patchAt(doc.steps, i, { label: e.target.value }) })}
              />
            </div>
            {s.kind === "decision" && (
              <Input
                value={s.no}
                placeholder="NO branch goes to…"
                onChange={(e) => onChange({ ...doc, steps: patchAt(doc.steps, i, { no: e.target.value }) })}
              />
            )}
          </RowShell>
        ))}
        <AddButton
          label="Add step"
          onClick={() =>
            onChange({ ...doc, steps: [...doc.steps, { kind: "step", label: `Step ${doc.steps.length + 1}`, no: "" }] })
          }
        />
      </div>
    </>
  )
}

// ---- org --------------------------------------------------------------------

function OrgEditor({ doc, onChange }: EditorProps<OrgDoc>) {
  return (
    <>
      <SectionLabel>Nodes (indent = depth)</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.rows.map((r, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, rows: removeAt(doc.rows, i) })}>
            <div className="flex items-center gap-1.5" style={{ paddingLeft: r.depth * 14 }}>
              <div className="flex shrink-0">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Outdent"
                  disabled={r.depth === 0}
                  onClick={() => onChange({ ...doc, rows: patchAt(doc.rows, i, { depth: Math.max(0, r.depth - 1) }) })}
                >
                  ‹
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Indent"
                  disabled={i === 0 || r.depth > doc.rows[i - 1].depth}
                  onClick={() => onChange({ ...doc, rows: patchAt(doc.rows, i, { depth: Math.min(4, r.depth + 1) }) })}
                >
                  ›
                </Button>
              </div>
              <Input
                className="flex-1"
                value={r.label}
                onChange={(e) => onChange({ ...doc, rows: patchAt(doc.rows, i, { label: e.target.value }) })}
              />
              <Input
                className="w-24"
                value={r.sublabel}
                placeholder="Sub"
                onChange={(e) => onChange({ ...doc, rows: patchAt(doc.rows, i, { sublabel: e.target.value }) })}
              />
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add node"
          onClick={() =>
            onChange({
              ...doc,
              rows: [
                ...doc.rows,
                {
                  depth: doc.rows.length > 0 ? doc.rows[doc.rows.length - 1].depth : 0,
                  label: `Node ${doc.rows.length + 1}`,
                  sublabel: "",
                },
              ],
            })
          }
        />
      </div>
    </>
  )
}

// ---- steps ------------------------------------------------------------------

function StepsEditor({ doc, onChange }: EditorProps<StepsDoc>) {
  return (
    <>
      <SectionLabel>Stages (left to right)</SectionLabel>
      <div className="flex flex-col gap-2">
        {doc.items.map((s, i) => (
          <RowShell key={i} onRemove={() => onChange({ ...doc, items: removeAt(doc.items, i) })}>
            <div className="flex gap-1.5">
              <Input
                className="flex-1"
                value={s.label}
                placeholder="Stage"
                onChange={(e) => onChange({ ...doc, items: patchAt(doc.items, i, { label: e.target.value }) })}
              />
              <Input
                className="flex-1"
                value={s.sublabel}
                placeholder="Sublabel"
                onChange={(e) => onChange({ ...doc, items: patchAt(doc.items, i, { sublabel: e.target.value }) })}
              />
            </div>
          </RowShell>
        ))}
        <AddButton
          label="Add stage"
          onClick={() =>
            onChange({ ...doc, items: [...doc.items, { label: `Stage ${doc.items.length + 1}`, sublabel: "" }] })
          }
        />
      </div>
    </>
  )
}

// ---- dispatcher -------------------------------------------------------------

export function EditorPanel({ doc, onChange }: EditorProps<Doc>) {
  let editor: ReactNode
  switch (doc.type) {
    case "architecture":
      editor = <ArchEditor doc={doc} onChange={onChange} />
      break
    case "quadrant":
      editor = <QuadrantEditor doc={doc} onChange={onChange} />
      break
    case "sequence":
      editor = <SequenceEditor doc={doc} onChange={onChange} />
      break
    case "timeline":
      editor = <TimelineEditor doc={doc} onChange={onChange} />
      break
    case "flowchart":
      editor = <FlowEditor doc={doc} onChange={onChange} />
      break
    case "org":
      editor = <OrgEditor doc={doc} onChange={onChange} />
      break
    case "steps":
      editor = <StepsEditor doc={doc} onChange={onChange} />
      break
    default: {
      const exhaustive: never = doc
      throw new Error(`unknown doc ${String(exhaustive)}`)
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <TitleField doc={doc} onChange={onChange} />
      {editor}
    </div>
  )
}
