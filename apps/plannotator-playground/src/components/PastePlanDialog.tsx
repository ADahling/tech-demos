import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

interface PastePlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLoad: (markdown: string) => void
}

export function PastePlanDialog({
  open,
  onOpenChange,
  onLoad,
}: PastePlanDialogProps) {
  const [draft, setDraft] = useState("")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Paste your own plan</DialogTitle>
          <DialogDescription>
            Paste any markdown implementation plan. Loading it replaces the
            current plan and its annotations.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={"# My plan\n\n## Steps\n\n1. …"}
          className="min-h-64 font-mono text-xs"
        />
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={draft.trim() === ""}
            onClick={() => {
              onLoad(draft)
              setDraft("")
              onOpenChange(false)
            }}
          >
            Load plan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
