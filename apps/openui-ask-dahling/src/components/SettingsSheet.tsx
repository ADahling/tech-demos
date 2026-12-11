import { Eye, EyeOff, KeyRound, ShieldCheck, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { DEFAULT_SETTINGS, type LiveSettings } from '@/lib/storage'

interface SettingsSheetProps {
  open: boolean
  settings: LiveSettings
  onOpenChange: (open: boolean) => void
  onSave: (settings: LiveSettings) => void
  onResetDemo: () => void
}

export function SettingsSheet({ open, settings, onOpenChange, onSave, onResetDemo }: SettingsSheetProps) {
  const [draft, setDraft] = useState(settings)
  const [reveal, setReveal] = useState(false)

  useEffect(() => {
    if (open) setDraft(settings)
  }, [open, settings])

  const set = (patch: Partial<LiveSettings>) => setDraft((d) => ({ ...d, ...patch }))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-serif text-xl">
            <KeyRound className="size-4.5 text-primary" />
            Live generation
          </SheetTitle>
          <SheetDescription>
            Paste any OpenAI-compatible API key and Ask Dahling will generate UI live for anything you type,
            using a system prompt built from the OpenUI component library.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-5 px-4 py-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/8 p-3 text-[13px] leading-relaxed">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              <span className="font-medium text-foreground">Your key stays on this device.</span>{' '}
              It's stored only in this browser's localStorage and sent straight from your browser to the
              endpoint below — there is no server in between. Clear it any time. The demo works fully
              without a key.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="oad-key">API key</Label>
            <div className="relative">
              <Input
                id="oad-key"
                type={reveal ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(e) => set({ apiKey: e.target.value })}
                placeholder="sk-…"
                autoComplete="off"
                className="pr-9 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setReveal((v) => !v)}
                aria-label={reveal ? 'Hide key' : 'Show key'}
                className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="oad-base">Base URL</Label>
            <Input
              id="oad-base"
              value={draft.baseUrl}
              onChange={(e) => set({ baseUrl: e.target.value })}
              placeholder={DEFAULT_SETTINGS.baseUrl}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Works with OpenAI, OpenRouter, Groq, Together, local servers — anything that speaks{' '}
              <code className="font-mono">/chat/completions</code>. The endpoint must allow browser (CORS)
              requests.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="oad-model">Model</Label>
            <Input
              id="oad-model"
              value={draft.model}
              onChange={(e) => set({ model: e.target.value })}
              placeholder={DEFAULT_SETTINGS.model}
              className="font-mono text-sm"
            />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => onSave(draft)}>
              Save settings
            </Button>
            {settings.apiKey && (
              <Button
                variant="outline"
                onClick={() => onSave({ ...draft, apiKey: '' })}
                className="gap-1.5"
              >
                <Trash2 className="size-3.5" />
                Clear key
              </Button>
            )}
          </div>
        </div>
        <SheetFooter className="mt-auto border-t border-border/60">
          <Button variant="ghost" size="sm" onClick={onResetDemo} className="text-muted-foreground">
            Reset demo data (transcript, checklists, form state)
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            Built on{' '}
            <a href="https://github.com/thesysdev/openui" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
              OpenUI
            </a>{' '}
            — the open standard for generative UI.
          </p>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
