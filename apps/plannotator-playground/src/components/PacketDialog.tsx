import { Check, Copy } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { buildFeedbackPacket } from "@/lib/export"
import type { Annotation, PlanBlock } from "@/lib/types"

interface PacketDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  planMarkdown: string
  blocks: PlanBlock[]
  annotations: Annotation[]
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <Button
      variant="outline"
      size="xs"
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => setCopied(true),
          () => setCopied(false),
        )
      }}
    >
      {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  )
}

export function PacketDialog({
  open,
  onOpenChange,
  planMarkdown,
  blocks,
  annotations,
}: PacketDialogProps) {
  const packet = useMemo(
    () => (open ? buildFeedbackPacket(planMarkdown, blocks, annotations) : null),
    [open, planMarkdown, blocks, annotations],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-3 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Feedback packet</DialogTitle>
          <DialogDescription>
            What a Plannotator-style deny sends back to the agent: the markdown
            it reads, plus this playground&apos;s structured JSON.
          </DialogDescription>
        </DialogHeader>
        {packet && (
          <Tabs defaultValue="markdown" className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2">
              <TabsList>
                <TabsTrigger value="markdown">Markdown</TabsTrigger>
                <TabsTrigger value="json">JSON</TabsTrigger>
              </TabsList>
              <TabsContent value="markdown" className="m-0">
                <CopyButton value={packet.wrapped} />
              </TabsContent>
              <TabsContent value="json" className="m-0">
                <CopyButton value={packet.json} />
              </TabsContent>
            </div>
            <TabsContent
              value="markdown"
              className="mt-2 min-h-0 flex-1 overflow-auto rounded-xl border bg-muted/40"
            >
              <pre className="p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {packet.wrapped}
              </pre>
            </TabsContent>
            <TabsContent
              value="json"
              className="mt-2 min-h-0 flex-1 overflow-auto rounded-xl border bg-muted/40"
            >
              <pre className="p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {packet.json}
              </pre>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  )
}
