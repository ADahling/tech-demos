import { ClipboardPaste, NotebookPen, Send } from "lucide-react"
import { useMemo, useState } from "react"

import { AnnotationSidebar } from "@/components/AnnotationSidebar"
import { PacketDialog } from "@/components/PacketDialog"
import { PastePlanDialog } from "@/components/PastePlanDialog"
import { PlanView, type AnnotationDraft } from "@/components/PlanView"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { parsePlanBlocks } from "@/lib/plan"
import { SAMPLE_PLANS } from "@/lib/samples"
import type { Annotation } from "@/lib/types"

export default function App() {
  const [planId, setPlanId] = useState(SAMPLE_PLANS[0].id)
  const [customPlan, setCustomPlan] = useState<string | null>(null)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [packetOpen, setPacketOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)

  const planMarkdown =
    customPlan ??
    (SAMPLE_PLANS.find((p) => p.id === planId) ?? SAMPLE_PLANS[0]).markdown
  const blocks = useMemo(() => parsePlanBlocks(planMarkdown), [planMarkdown])

  const loadPlan = (id: string | null, markdown?: string) => {
    if (id) {
      setPlanId(id)
      setCustomPlan(null)
    } else if (markdown !== undefined) {
      setCustomPlan(markdown)
    }
    setAnnotations([])
    setActiveId(null)
  }

  const createAnnotation = (draft: AnnotationDraft) => {
    const first = draft.segments[0]
    const last = draft.segments[draft.segments.length - 1]
    const ann: Annotation = {
      id: crypto.randomUUID(),
      type: draft.type,
      blockId: first?.blockId ?? "",
      startOffset: first?.start ?? 0,
      endOffset: last?.end ?? 0,
      originalText: draft.originalText,
      ...(draft.text !== undefined ? { text: draft.text } : {}),
      createdA: Date.now(),
      segments: draft.segments,
    }
    setAnnotations((prev) => [...prev, ann])
    setActiveId(ann.id)
  }

  const addGlobalComment = (text: string) => {
    createAnnotation({
      type: "GLOBAL_COMMENT",
      segments: [],
      originalText: "",
      text,
    })
  }

  const sidebar = (
    <AnnotationSidebar
      blocks={blocks}
      annotations={annotations}
      activeId={activeId}
      onSelect={setActiveId}
      onUpdateText={(id, text) =>
        setAnnotations((prev) =>
          prev.map((a) => (a.id === id ? { ...a, text } : a)),
        )
      }
      onRemove={(id) => {
        setAnnotations((prev) => prev.filter((a) => a.id !== id))
        setActiveId((cur) => (cur === id ? null : cur))
      }}
      onAddGlobalComment={addGlobalComment}
      onClearAll={() => {
        setAnnotations([])
        setActiveId(null)
      }}
    />
  )

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-red-600 text-white">
              <NotebookPen className="size-4" />
            </span>
            <div className="leading-tight">
              <h1 className="text-sm font-semibold">Plannotator Playground</h1>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Red-pen an agent&apos;s plan, send the feedback packet
              </p>
            </div>
          </div>

          <div className="ms-auto flex flex-wrap items-center gap-2">
            <Tabs
              value={customPlan !== null ? "custom" : planId}
              onValueChange={(v) => {
                if (v !== "custom") loadPlan(v)
              }}
            >
              <TabsList>
                {SAMPLE_PLANS.map((p) => (
                  <TabsTrigger key={p.id} value={p.id} className="text-xs">
                    {p.name}
                  </TabsTrigger>
                ))}
                {customPlan !== null && (
                  <TabsTrigger value="custom" className="text-xs">
                    Pasted
                  </TabsTrigger>
                )}
              </TabsList>
            </Tabs>
            <Button variant="outline" size="sm" onClick={() => setPasteOpen(true)}>
              <ClipboardPaste data-icon="inline-start" />
              <span className="hidden sm:inline">Paste plan</span>
              <span className="sm:hidden">Paste</span>
            </Button>
            <Button
              size="sm"
              disabled={annotations.length === 0}
              onClick={() => setPacketOpen(true)}
            >
              <Send data-icon="inline-start" />
              Send to agent
              {annotations.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ms-1 h-4 min-w-4 px-1 text-[10px]"
                >
                  {annotations.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-8">
            <PlanView
              blocks={blocks}
              annotations={annotations}
              activeId={activeId}
              onSelectAnnotation={setActiveId}
              onCreate={createAnnotation}
            />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Inspired by{" "}
            <a
              className="underline underline-offset-2 hover:text-foreground"
              href="https://github.com/backnotprop/plannotator"
              target="_blank"
              rel="noreferrer"
            >
              Plannotator
            </a>
            {" — annotation types and feedback format mirrored from its plan review."}
          </p>
        </div>

        <aside className="hidden min-h-0 lg:block">
          <div className="sticky top-20 flex max-h-[calc(100dvh-6rem)] flex-col">
            {sidebar}
          </div>
        </aside>
      </main>

      {/* Mobile: annotations live in a bottom sheet */}
      <div className="fixed right-4 bottom-4 z-30 lg:hidden">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            render={
              <Button size="lg" className="rounded-full shadow-lg">
                <NotebookPen data-icon="inline-start" />
                Annotations
                <Badge
                  variant="secondary"
                  className="ms-1 h-4 min-w-4 px-1 text-[10px]"
                >
                  {annotations.length}
                </Badge>
              </Button>
            }
          />
          <SheetContent side="bottom" className="h-[70dvh] px-4 pb-4">
            <SheetHeader className="px-0">
              <SheetTitle className="sr-only">Annotations</SheetTitle>
            </SheetHeader>
            <div className="min-h-0 flex-1">{sidebar}</div>
          </SheetContent>
        </Sheet>
      </div>

      <PastePlanDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        onLoad={(markdown) => loadPlan(null, markdown)}
      />
      <PacketDialog
        open={packetOpen}
        onOpenChange={setPacketOpen}
        planMarkdown={planMarkdown}
        blocks={blocks}
        annotations={annotations}
      />
    </div>
  )
}
