import { Renderer, type ActionEvent } from '@openuidev/react-lang'
import {
  Check,
  Code2,
  Copy,
  FileSpreadsheet,
  ImageDown,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { memo, useCallback, useEffect, useRef, useState } from 'react'

import { LangView } from '@/components/LangView'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { copyText, downloadFile, downloadPng, tablesToCsv } from '@/lib/exporters'
import { library } from '@/lib/openui'
import { loadJSON, saveJSON } from '@/lib/storage'

export interface ChatMessageData {
  id: string
  role: 'user' | 'assistant'
  /** User prompt text, or assistant OpenUI Lang source. */
  content: string
  /** Key under which interactive state persists (presets share one key). */
  stateKey?: string
  source?: 'canned' | 'live' | 'error'
}

interface AssistantMessageProps {
  message: ChatMessageData
  isStreaming: boolean
  dark: boolean
  onAction: (event: ActionEvent) => void
}

function ToolbarButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
  active?: boolean
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant={active ? 'secondary' : 'ghost'}
            size="icon-sm"
            onClick={onClick}
            aria-label={label}
            className="text-muted-foreground hover:text-foreground"
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

export const AssistantMessage = memo(function AssistantMessage({
  message,
  isStreaming,
  dark,
  onAction,
}: AssistantMessageProps) {
  const [showLang, setShowLang] = useState(false)
  const [copied, setCopied] = useState<'text' | 'lang' | null>(null)
  const [hasTable, setHasTable] = useState(false)
  const renderRef = useRef<HTMLDivElement>(null)
  const stateKey = message.stateKey ?? message.id
  // Loaded once per mount; the renderer owns state afterwards.
  const [initialState] = useState<Record<string, unknown>>(() =>
    loadJSON<Record<string, unknown>>(`state:${stateKey}`, {}),
  )

  useEffect(() => {
    if (!isStreaming && renderRef.current) {
      setHasTable(renderRef.current.querySelector('table') !== null)
    }
  }, [isStreaming])

  const handleStateUpdate = useCallback(
    (state: Record<string, unknown>) => saveJSON(`state:${stateKey}`, state),
    [stateKey],
  )

  const flashCopied = (kind: 'text' | 'lang') => {
    setCopied(kind)
    setTimeout(() => setCopied(null), 1500)
  }

  const handleCopyText = async () => {
    if (renderRef.current) {
      await copyText(renderRef.current.innerText)
      flashCopied('text')
    }
  }
  const handleCopyLang = async () => {
    await copyText(message.content)
    flashCopied('lang')
  }
  const handleCsv = () => {
    if (!renderRef.current) return
    const csv = tablesToCsv(renderRef.current)
    if (csv) downloadFile(csv, `ask-dahling-${stateKey}.csv`, 'text/csv')
  }
  const handlePng = async () => {
    if (renderRef.current) {
      await downloadPng(renderRef.current, `ask-dahling-${stateKey}.png`, dark ? '#17121a' : '#faf6ee')
    }
  }

  return (
    <div className="group flex gap-3 sm:gap-4">
      <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/30">
        <Sparkles className="size-4 text-primary" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="font-serif text-sm font-semibold italic text-primary">Dahling</span>
          {message.source === 'live' && (
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium tracking-wide text-primary uppercase">
              live
            </span>
          )}
          {isStreaming && <Loader2 className="size-3.5 animate-spin text-muted-foreground" aria-hidden />}
          <div className="ml-auto flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            {!isStreaming && (
              <>
                <ToolbarButton label={copied === 'text' ? 'Copied!' : 'Copy as text'} onClick={handleCopyText}>
                  {copied === 'text' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                </ToolbarButton>
                {hasTable && (
                  <ToolbarButton label="Download CSV" onClick={handleCsv}>
                    <FileSpreadsheet className="size-3.5" />
                  </ToolbarButton>
                )}
                <ToolbarButton label="Download PNG" onClick={handlePng}>
                  <ImageDown className="size-3.5" />
                </ToolbarButton>
                <ToolbarButton
                  label={copied === 'lang' ? 'Copied!' : 'Copy OpenUI Lang'}
                  onClick={handleCopyLang}
                >
                  {copied === 'lang' ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                </ToolbarButton>
              </>
            )}
            <ToolbarButton
              label={showLang ? 'Hide OpenUI Lang' : 'Show OpenUI Lang'}
              onClick={() => setShowLang((v) => !v)}
              active={showLang}
            >
              <Code2 className="size-3.5" />
            </ToolbarButton>
          </div>
        </div>
        <div className={showLang ? 'grid gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]' : undefined}>
          <div ref={renderRef} className="oad-render min-w-0">
            <Renderer
              response={message.content}
              library={library}
              isStreaming={isStreaming}
              onAction={onAction}
              initialState={initialState}
              onStateUpdate={handleStateUpdate}
            />
          </div>
          {showLang && (
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                  OpenUI Lang · {message.content.split('\n').length} statements
                </span>
              </div>
              <LangView lang={message.content} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export function UserMessage({ content }: { content: string }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] rounded-2xl rounded-br-md border border-primary/25 bg-primary/10 px-4 py-2.5 text-[15px] leading-relaxed sm:max-w-[70%]">
        {content}
      </div>
    </div>
  )
}

export function ErrorMessage({ content }: { content: string }) {
  return (
    <div className="flex gap-3 sm:gap-4">
      <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive/15 ring-1 ring-destructive/30">
        <Sparkles className="size-4 text-destructive" aria-hidden />
      </div>
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
        {content}
      </div>
    </div>
  )
}
