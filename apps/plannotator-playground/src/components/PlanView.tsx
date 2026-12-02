import DOMPurify from "dompurify"
import { MessageSquarePlus, Replace, Strikethrough } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { marked } from "marked"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { applyHighlight, textOffsetOf } from "@/lib/highlight"
import type { Annotation, AnnotationSegment, AnnotationType, PlanBlock } from "@/lib/types"

export interface AnnotationDraft {
  type: AnnotationType
  segments: AnnotationSegment[]
  originalText: string
  text?: string
}

interface PendingSelection {
  segments: AnnotationSegment[]
  originalText: string
  top: number
  left: number
}

interface PlanViewProps {
  blocks: PlanBlock[]
  annotations: Annotation[]
  activeId: string | null
  onSelectAnnotation: (id: string | null) => void
  onCreate: (draft: AnnotationDraft) => void
}

type ComposerMode = "REPLACEMENT" | "COMMENT" | null

export function PlanView({
  blocks,
  annotations,
  activeId,
  onSelectAnnotation,
  onCreate,
}: PlanViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  const [pending, setPending] = useState<PendingSelection | null>(null)
  const [composer, setComposer] = useState<ComposerMode>(null)
  const [composerText, setComposerText] = useState("")
  const pendingRef = useRef(pending)
  const composerRef = useRef(composer)
  useEffect(() => {
    pendingRef.current = pending
    composerRef.current = composer
  }, [pending, composer])

  const htmlByBlock = useMemo(() => {
    const map = new Map<string, string>()
    for (const block of blocks) {
      const raw = marked.parse(block.markdown, { async: false })
      map.set(block.id, DOMPurify.sanitize(raw))
    }
    return map
  }, [blocks])

  // Render block HTML and re-apply highlight marks whenever content or
  // annotations change. Offsets are over textContent, so marks can be layered
  // sequentially even when annotations overlap.
  useEffect(() => {
    const article = articleRef.current
    if (!article) return
    const sections = article.querySelectorAll<HTMLElement>("[data-block-id]")
    const byId = new Map<string, HTMLElement>()
    sections.forEach((el) => {
      const id = el.dataset.blockId
      if (!id) return
      el.innerHTML = htmlByBlock.get(id) ?? ""
      byId.set(id, el)
    })
    for (const ann of annotations) {
      for (const seg of ann.segments) {
        const el = byId.get(seg.blockId)
        if (el) applyHighlight(el, { ...seg, annId: ann.id, type: ann.type })
      }
    }
  }, [htmlByBlock, annotations])

  useEffect(() => {
    const article = articleRef.current
    if (!article) return
    article.querySelectorAll<HTMLElement>("mark[data-ann-id]").forEach((m) => {
      if (m.dataset.annId === activeId) m.dataset.active = "true"
      else delete m.dataset.active
    })
  }, [activeId, annotations, htmlByBlock])

  const captureSelection = useCallback(() => {
    const article = articleRef.current
    const container = containerRef.current
    if (!article || !container) return
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return
    const range = sel.getRangeAt(0)
    if (!article.contains(range.commonAncestorContainer)) return

    const segments: AnnotationSegment[] = []
    const sections = article.querySelectorAll<HTMLElement>("[data-block-id]")
    sections.forEach((el) => {
      if (!range.intersectsNode(el)) return
      const blockId = el.dataset.blockId
      if (!blockId) return
      const total = el.textContent?.length ?? 0
      const start = el.contains(range.startContainer)
        ? textOffsetOf(el, range.startContainer, range.startOffset)
        : 0
      const end = el.contains(range.endContainer)
        ? textOffsetOf(el, range.endContainer, range.endOffset)
        : total
      const text = (el.textContent ?? "").slice(start, end)
      if (text.trim() === "") return
      segments.push({ blockId, start, end, text })
    })
    if (segments.length === 0) return

    // Trim whitespace caught at the drag edges, so a replacement diff never
    // swallows the spaces around the selected phrase.
    const first = segments[0]
    const lead = first.text.length - first.text.trimStart().length
    first.start += lead
    first.text = first.text.slice(lead)
    const last = segments[segments.length - 1]
    const trail = last.text.length - last.text.trimEnd().length
    last.end -= trail
    last.text = last.text.slice(0, last.text.length - trail)

    const rect = range.getBoundingClientRect()
    const containerRect = container.getBoundingClientRect()
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - containerRect.left, 90),
      containerRect.width - 90,
    )
    setPending({
      segments,
      originalText: sel.toString().trim(),
      top: rect.bottom - containerRect.top + 8,
      left,
    })
    setComposer(null)
    setComposerText("")
  }, [])

  // pointerup covers mouse; the debounced selectionchange covers touch
  // selection handles, which never fire pointerup on the selected text.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onSelectionChange = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed) {
          // Selection collapsed (e.g. a click elsewhere): hide the toolbar
          // unless a composer is open and holding focus in its textarea.
          if (pendingRef.current && composerRef.current === null) {
            setPending(null)
          }
          return
        }
        captureSelection()
      }, 350)
    }
    document.addEventListener("selectionchange", onSelectionChange)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("selectionchange", onSelectionChange)
    }
  }, [captureSelection])

  const dismiss = useCallback(() => {
    setPending(null)
    setComposer(null)
    setComposerText("")
    window.getSelection()?.removeAllRanges()
  }, [])

  const create = useCallback(
    (type: AnnotationType, text?: string) => {
      const p = pendingRef.current
      if (!p) return
      onCreate({ type, segments: p.segments, originalText: p.originalText, text })
      dismiss()
    },
    [onCreate, dismiss],
  )

  const openComposer = (mode: Exclude<ComposerMode, null>) => {
    setComposer(mode)
    setComposerText(mode === "REPLACEMENT" ? (pending?.originalText ?? "") : "")
  }

  return (
    <div ref={containerRef} className="relative">
      <article
        ref={articleRef}
        className="plan-doc"
        onPointerUp={() => setTimeout(captureSelection, 0)}
        onClick={(e) => {
          const mark = (e.target as HTMLElement).closest<HTMLElement>(
            "mark[data-ann-id]",
          )
          onSelectAnnotation(mark?.dataset.annId ?? null)
        }}
      >
        {blocks.map((block) => (
          <section
            key={block.id}
            data-block-id={block.id}
            data-start-line={block.startLine}
          />
        ))}
      </article>

      {pending && (
        <div
          className="absolute z-20 w-max max-w-[min(20rem,90vw)] -translate-x-1/2 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
          style={{ top: pending.top, left: pending.left }}
          onPointerDown={(e) => e.preventDefault()}
        >
          {composer === null ? (
            <div className="flex items-center gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-600 dark:text-red-400"
                onClick={() => create("DELETION")}
              >
                <Strikethrough data-icon="inline-start" />
                Delete
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-amber-600 hover:text-amber-600 dark:text-amber-400"
                onClick={() => openComposer("REPLACEMENT")}
              >
                <Replace data-icon="inline-start" />
                Replace
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-sky-600 hover:text-sky-600 dark:text-sky-400"
                onClick={() => openComposer("COMMENT")}
              >
                <MessageSquarePlus data-icon="inline-start" />
                Comment
              </Button>
            </div>
          ) : (
            <div className="flex w-72 max-w-full flex-col gap-2 p-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {composer === "REPLACEMENT"
                  ? "Replace selection with:"
                  : "Comment on selection:"}
              </p>
              <Textarea
                autoFocus
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onPointerDown={(e) => e.stopPropagation()}
                placeholder={
                  composer === "REPLACEMENT" ? "New text…" : "What should change?"
                }
                className="min-h-20 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault()
                    create(composer, composerText)
                  }
                  if (e.key === "Escape") dismiss()
                }}
              />
              <div className="flex justify-end gap-1.5">
                <Button variant="ghost" size="xs" onClick={dismiss}>
                  Cancel
                </Button>
                <Button
                  size="xs"
                  disabled={composer === "COMMENT" && composerText.trim() === ""}
                  onClick={() => create(composer, composerText)}
                >
                  Save
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
