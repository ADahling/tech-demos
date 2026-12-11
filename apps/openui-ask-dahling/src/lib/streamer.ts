/**
 * Fake token streamer: feeds a complete OpenUI Lang program to the UI in
 * small chunks on a timer, so canned answers render progressively exactly
 * like live model output would.
 */
export function streamCanned(
  full: string,
  onChunk: (textSoFar: string) => void,
  onDone: () => void,
): () => void {
  // Split into token-ish pieces (keep whitespace attached to the next piece).
  const pieces = full.match(/\S+\s*/g) ?? [full]
  let i = 0
  let shown = ''
  let cancelled = false
  let timer: ReturnType<typeof setTimeout>

  const tick = () => {
    if (cancelled) return
    // 1-3 "tokens" per tick keeps ~60-90 chars/frame: fast but visibly alive.
    const take = 1 + Math.floor(Math.random() * 3)
    shown += pieces.slice(i, i + take).join('')
    i += take
    onChunk(shown)
    if (i >= pieces.length) {
      onDone()
      return
    }
    timer = setTimeout(tick, 14 + Math.random() * 26)
  }

  timer = setTimeout(tick, 220)
  return () => {
    cancelled = true
    clearTimeout(timer)
  }
}
