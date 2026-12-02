import { MessageCircle, Pencil, Trash2, X } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { sortAnnotationsInDocumentOrder } from "@/lib/export"
import { snippetLines } from "@/lib/plan"
import type { Annotation, PlanBlock } from "@/lib/types"

interface AnnotationSidebarProps {
  blocks: PlanBlock[]
  annotations: Annotation[]
  activeId: string | null
  onSelect: (id: string | null) => void
  onUpdateText: (id: string, text: string) => void
  onRemove: (id: string) => void
  onAddGlobalComment: (text: string) => void
  onClearAll: () => void
}

const TYPE_META: Record<
  Annotation["type"],
  { label: string; className: string }
> = {
  DELETION: {
    label: "Delete",
    className:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30",
  },
  REPLACEMENT: {
    label: "Replace",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
  },
  COMMENT: {
    label: "Comment",
    className:
      "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30",
  },
  GLOBAL_COMMENT: {
    label: "Global",
    className:
      "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30",
  },
}

function annotationLineLabel(
  blocks: PlanBlock[],
  ann: Annotation,
): string | null {
  if (ann.type === "GLOBAL_COMMENT" || ann.segments.length === 0) return null
  const first = ann.segments[0]
  const last = ann.segments[ann.segments.length - 1]
  const firstBlock = blocks.find((b) => b.id === first.blockId)
  const lastBlock = blocks.find((b) => b.id === last.blockId)
  if (!firstBlock || !lastBlock) return null
  const f = snippetLines(firstBlock, first.text)?.first ?? firstBlock.startLine
  const l = snippetLines(lastBlock, last.text)?.last ?? lastBlock.endLine
  return f === l ? `line ${f}` : `lines ${f}\u2013${l}`
}

function AnnotationCard({
  blocks,
  ann,
  active,
  onSelect,
  onUpdateText,
  onRemove,
}: {
  blocks: PlanBlock[]
  ann: Annotation
  active: boolean
  onSelect: () => void
  onUpdateText: (text: string) => void
  onRemove: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(ann.text ?? "")
  const meta = TYPE_META[ann.type]
  const lineLabel = annotationLineLabel(blocks, ann)
  const editable = ann.type !== "DELETION"

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      className={`group rounded-xl border p-3 text-left transition-colors ${
        active ? "border-foreground/40 bg-muted/60" : "hover:bg-muted/40"
      }`}
    >
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={meta.className}>
          {meta.label}
        </Badge>
        {lineLabel && (
          <span className="text-xs text-muted-foreground">({lineLabel})</span>
        )}
        <span className="ms-auto flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          {editable && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Edit annotation"
              onClick={(e) => {
                e.stopPropagation()
                setDraft(ann.text ?? "")
                setEditing((v) => !v)
              }}
            >
              <Pencil />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Remove annotation"
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <Trash2 />
          </Button>
        </span>
      </div>

      {ann.originalText && (
        <p
          className={`mt-2 line-clamp-3 border-s-2 ps-2 font-mono text-xs text-muted-foreground ${
            ann.type === "DELETION" ? "line-through decoration-red-500/70" : ""
          }`}
        >
          {ann.originalText}
        </p>
      )}

      {editing ? (
        <div className="mt-2 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="min-h-16 text-sm"
          />
          <div className="flex justify-end gap-1.5">
            <Button variant="ghost" size="xs" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              size="xs"
              onClick={() => {
                onUpdateText(draft)
                setEditing(false)
              }}
            >
              Save
            </Button>
          </div>
        </div>
      ) : (
        ann.text !== undefined &&
        ann.text !== "" && (
          <p className="mt-2 text-sm whitespace-pre-wrap">
            {ann.type === "REPLACEMENT" && (
              <span className="me-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                →
              </span>
            )}
            {ann.text}
          </p>
        )
      )}
    </div>
  )
}

export function AnnotationSidebar({
  blocks,
  annotations,
  activeId,
  onSelect,
  onUpdateText,
  onRemove,
  onAddGlobalComment,
  onClearAll,
}: AnnotationSidebarProps) {
  const [globalDraft, setGlobalDraft] = useState("")
  const sorted = sortAnnotationsInDocumentOrder(annotations, blocks)

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          Annotations
          <span className="ms-1.5 text-muted-foreground">
            {annotations.length}
          </span>
        </h2>
        {annotations.length > 0 && (
          <Button variant="ghost" size="xs" onClick={onClearAll}>
            <X data-icon="inline-start" />
            Clear all
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Textarea
          value={globalDraft}
          onChange={(e) => setGlobalDraft(e.target.value)}
          placeholder="General feedback about the plan…"
          className="min-h-16 text-sm"
        />
        <Button
          variant="outline"
          size="sm"
          className="self-end"
          disabled={globalDraft.trim() === ""}
          onClick={() => {
            onAddGlobalComment(globalDraft.trim())
            setGlobalDraft("")
          }}
        >
          <MessageCircle data-icon="inline-start" />
          Add global comment
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-2">
        {sorted.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
            Select any line or span in the plan, then mark it{" "}
            <span className="text-red-600 dark:text-red-400">Delete</span>,{" "}
            <span className="text-amber-600 dark:text-amber-400">Replace</span>{" "}
            or <span className="text-sky-600 dark:text-sky-400">Comment</span>.
          </p>
        ) : (
          sorted.map((ann) => (
            <AnnotationCard
              key={ann.id}
              blocks={blocks}
              ann={ann}
              active={ann.id === activeId}
              onSelect={() => onSelect(ann.id === activeId ? null : ann.id)}
              onUpdateText={(text) => onUpdateText(ann.id, text)}
              onRemove={() => onRemove(ann.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
