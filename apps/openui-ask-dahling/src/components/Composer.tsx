import { ArrowUp, Square } from 'lucide-react'
import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { PRESETS } from '@/lib/presets'

interface ComposerProps {
  busy: boolean
  liveMode: boolean
  model: string
  showChips: boolean
  onSend: (prompt: string) => void
  onStop: () => void
}

export function Composer({ busy, liveMode, model, showChips, onSend, onStop }: ComposerProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const submit = () => {
    const prompt = value.trim()
    if (!prompt || busy) return
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    onSend(prompt)
  }

  return (
    <div className="sticky bottom-0 z-30 border-t border-border/60 bg-background/85 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 backdrop-blur-md">
      <div className="mx-auto max-w-3xl px-4">
        {showChips && (
          <div className="no-scrollbar mb-2.5 flex gap-2 overflow-x-auto">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={busy}
                onClick={() => onSend(p.prompt)}
                className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2 rounded-3xl border border-border bg-card p-2 shadow-lg shadow-black/5 transition-colors focus-within:border-primary/60">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={1}
            placeholder={busy ? 'Building your UI…' : 'Ask for a plan, a form, a comparison…'}
            aria-label="Ask Dahling"
            className="max-h-40 min-h-[2.5rem] flex-1 resize-none bg-transparent px-3 py-2 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/70"
          />
          {busy ? (
            <Button size="icon" variant="secondary" onClick={onStop} aria-label="Stop generating" className="rounded-full">
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              size="icon"
              onClick={submit}
              disabled={!value.trim()}
              aria-label="Send"
              className="rounded-full shadow-[0_0_16px_-4px_var(--primary)]"
            >
              <ArrowUp className="size-4.5" />
            </Button>
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          {liveMode ? (
            <>
              Live generation via <span className="font-mono">{model}</span> — your key never leaves this browser.
            </>
          ) : (
            <>Demo mode — presets stream hand-crafted OpenUI Lang. Add a key in Settings for live answers.</>
          )}
        </p>
      </div>
    </div>
  )
}
