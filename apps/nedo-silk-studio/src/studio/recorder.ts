const MIME_CANDIDATES = [
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
]

export interface RecordingHandle {
  stop: () => void
}

/**
 * Records the WebGPU canvas into a WebM clip with MediaRecorder and triggers a
 * local download when finished. Stops automatically after `maxSeconds`.
 */
export function recordCanvasClip(
  canvas: HTMLCanvasElement,
  maxSeconds: number,
  onDone: () => void,
): RecordingHandle | null {
  const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m))
  if (!mimeType || typeof canvas.captureStream !== "function") return null

  const stream = canvas.captureStream(60)
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 12_000_000,
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  recorder.onstop = () => {
    for (const track of stream.getTracks()) track.stop()
    const blob = new Blob(chunks, { type: "video/webm" })
    downloadBlob(blob, `silk-studio-${timestamp()}.webm`)
    onDone()
  }
  recorder.start(250)

  const timeout = window.setTimeout(() => {
    if (recorder.state !== "inactive") recorder.stop()
  }, maxSeconds * 1000)

  return {
    stop: () => {
      window.clearTimeout(timeout)
      if (recorder.state !== "inactive") recorder.stop()
    },
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function timestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)
}
