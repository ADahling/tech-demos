import type { LiveSettings } from './storage'

export interface StreamHandlers {
  onChunk: (textSoFar: string) => void
  signal?: AbortSignal
}

/**
 * Stream a chat completion from any OpenAI-compatible endpoint, directly
 * from the browser. Returns the final accumulated text.
 */
export async function streamCompletion(
  settings: LiveSettings,
  systemPrompt: string,
  userPrompt: string,
  { onChunk, signal }: StreamHandlers,
): Promise<string> {
  const base = settings.baseUrl.replace(/\/+$/, '')
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  })

  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`
    try {
      const body = (await res.json()) as { error?: { message?: string } }
      if (body.error?.message) detail = body.error.message
    } catch {
      // keep the status text
    }
    throw new Error(detail)
  }
  if (!res.body) throw new Error('The endpoint returned no response body.')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let text = ''

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const payload = trimmed.slice(5).trim()
      if (payload === '[DONE]') continue
      try {
        const json = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>
        }
        const delta = json.choices?.[0]?.delta?.content
        if (delta) {
          text += delta
          onChunk(stripFences(text))
        }
      } catch {
        // partial JSON across chunks is possible with some providers; skip
      }
    }
  }
  return stripFences(text)
}

/** Models sometimes wrap output in ``` fences despite instructions. */
export function stripFences(text: string): string {
  const t = text.trim()
  if (!t.startsWith('```')) return text
  return t
    .replace(/^```[a-zA-Z-]*\n?/, '')
    .replace(/\n?```\s*$/, '')
}
