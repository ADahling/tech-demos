import type { ActionEvent } from '@openuidev/react-lang'
import { ThemeProvider } from '@openuidev/react-ui'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { AssistantMessage, ErrorMessage, UserMessage, type ChatMessageData } from '@/components/ChatMessage'
import { Composer } from '@/components/Composer'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { SettingsSheet } from '@/components/SettingsSheet'
import { TooltipProvider } from '@/components/ui/tooltip'
import { streamCompletion } from '@/lib/llm'
import { buildSystemPrompt, darkTheme, lightTheme } from '@/lib/openui'
import { FALLBACK_LANG, matchCanned, type Preset } from '@/lib/presets'
import { streamCanned } from '@/lib/streamer'
import {
  clearAllDemoData,
  loadJSON,
  loadSettings,
  saveJSON,
  saveSettings,
  type LiveSettings,
} from '@/lib/storage'

let idCounter = 0
const nextId = () => `m${Date.now().toString(36)}-${idCounter++}`

export default function App() {
  const [messages, setMessages] = useState<ChatMessageData[]>(() =>
    loadJSON<ChatMessageData[]>('transcript', []),
  )
  const [streamingId, setStreamingId] = useState<string | null>(null)
  const [settings, setSettings] = useState<LiveSettings>(loadSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dark, setDark] = useState(() => loadJSON<boolean>('theme-dark', true))
  const cancelRef = useRef<(() => void) | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const liveMode = settings.apiKey.trim().length > 0
  const systemPrompt = useMemo(buildSystemPrompt, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    saveJSON('theme-dark', dark)
  }, [dark])

  // Persist the transcript once nothing is mid-stream.
  useEffect(() => {
    if (streamingId === null) saveJSON('transcript', messages)
  }, [messages, streamingId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, streamingId])

  const updateMessage = useCallback((id: string, content: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content } : m)))
  }, [])

  const send = useCallback(
    (prompt: string, presetHint?: Preset) => {
      if (streamingId !== null) return
      const userMsg: ChatMessageData = { id: nextId(), role: 'user', content: prompt }
      const assistantId = nextId()
      const canned = presetHint
        ? { lang: presetHint.lang, presetId: presetHint.id }
        : matchCanned(prompt)

      if (!liveMode || canned) {
        const lang = canned?.lang ?? FALLBACK_LANG
        const assistantMsg: ChatMessageData = {
          id: assistantId,
          role: 'assistant',
          content: '',
          source: 'canned',
          stateKey: canned?.presetId ? `preset:${canned.presetId}` : assistantId,
        }
        setMessages((prev) => [...prev, userMsg, assistantMsg])
        setStreamingId(assistantId)
        cancelRef.current = streamCanned(
          lang,
          (shown) => updateMessage(assistantId, shown),
          () => {
            setStreamingId(null)
            cancelRef.current = null
          },
        )
        return
      }

      const assistantMsg: ChatMessageData = {
        id: assistantId,
        role: 'assistant',
        content: '',
        source: 'live',
        stateKey: assistantId,
      }
      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setStreamingId(assistantId)
      const controller = new AbortController()
      cancelRef.current = () => controller.abort()
      streamCompletion(settings, systemPrompt, prompt, {
        signal: controller.signal,
        onChunk: (text) => updateMessage(assistantId, text),
      })
        .then((finalText) => {
          updateMessage(assistantId, finalText)
        })
        .catch((err: unknown) => {
          const aborted = err instanceof DOMException && err.name === 'AbortError'
          if (!aborted) {
            const detail = err instanceof Error ? err.message : String(err)
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      source: 'error' as const,
                      content: `Live generation failed: ${detail} — check your key, model and base URL in Settings. Presets still work without a key.`,
                    }
                  : m,
              ),
            )
          }
        })
        .finally(() => {
          setStreamingId(null)
          cancelRef.current = null
        })
    },
    [liveMode, settings, streamingId, systemPrompt, updateMessage],
  )

  const handleStop = useCallback(() => {
    cancelRef.current?.()
    cancelRef.current = null
    setStreamingId(null)
  }, [])

  const handleAction = useCallback(
    (event: ActionEvent) => {
      if (event.type === 'open_url') {
        const url = event.params.url
        if (typeof url === 'string' && /^https?:\/\//.test(url)) {
          window.open(url, '_blank', 'noopener,noreferrer')
        }
        return
      }
      // continue_conversation (@ToAssistant and plain buttons)
      const text =
        (typeof event.params.message === 'string' && event.params.message) ||
        event.humanFriendlyMessage
      if (text) send(text)
    },
    [send],
  )

  const handleReset = useCallback(() => {
    handleStop()
    clearAllDemoData()
    setMessages([])
  }, [handleStop])

  const handleSaveSettings = useCallback((next: LiveSettings) => {
    setSettings(next)
    saveSettings(next)
    setSettingsOpen(false)
  }, [])

  return (
    <ThemeProvider mode={dark ? 'dark' : 'light'} darkTheme={darkTheme} lightTheme={lightTheme}>
      <TooltipProvider delay={200}>
        <div className="flex min-h-dvh flex-col">
          <Header
            dark={dark}
            liveMode={liveMode}
            hasMessages={messages.length > 0}
            onToggleDark={() => setDark((d) => !d)}
            onOpenSettings={() => setSettingsOpen(true)}
            onReset={handleReset}
          />
          <main className="flex-1">
            {messages.length === 0 ? (
              <Hero onPreset={(preset) => send(preset.prompt, preset)} />
            ) : (
              <div className="mx-auto flex max-w-3xl flex-col gap-7 px-4 py-8">
                {messages.map((m) =>
                  m.role === 'user' ? (
                    <UserMessage key={m.id} content={m.content} />
                  ) : m.source === 'error' ? (
                    <ErrorMessage key={m.id} content={m.content} />
                  ) : (
                    <AssistantMessage
                      key={m.id}
                      message={m}
                      isStreaming={m.id === streamingId}
                      dark={dark}
                      onAction={handleAction}
                    />
                  ),
                )}
                <div ref={endRef} />
              </div>
            )}
          </main>
          <Composer
            busy={streamingId !== null}
            liveMode={liveMode}
            model={settings.model}
            showChips={messages.length > 0}
            onSend={send}
            onStop={handleStop}
          />
        </div>
        <SettingsSheet
          open={settingsOpen}
          settings={settings}
          onOpenChange={setSettingsOpen}
          onSave={handleSaveSettings}
          onResetDemo={() => {
            handleReset()
            setSettingsOpen(false)
          }}
        />
      </TooltipProvider>
    </ThemeProvider>
  )
}
