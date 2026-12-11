const MIME_WITH_AUDIO = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
]

const MIME_VIDEO = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]

export type RecordingHandle = {
  stop: () => void
}

export function webmSupported(): boolean {
  if (typeof MediaRecorder === "undefined") return false
  return MIME_VIDEO.some((type) => MediaRecorder.isTypeSupported(type))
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

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png")
  })
}

function pickMime(withAudio: boolean): string | null {
  const list = withAudio ? MIME_WITH_AUDIO : MIME_VIDEO
  return list.find((type) => MediaRecorder.isTypeSupported(type)) ?? null
}

/**
 * Records the composited canvas. Optional mic audio is mixed in when the
 * browser allows it. Stops on its own after `maxSeconds`.
 */
export async function startClip(options: {
  canvas: HTMLCanvasElement
  withMic: boolean
  filename: string
  maxSeconds: number
  onMicDenied: () => void
  onDone: () => void
}): Promise<RecordingHandle | null> {
  if (typeof options.canvas.captureStream !== "function") return null
  let micDenied = false
  let micStream: MediaStream | null = null
  if (options.withMic && navigator.mediaDevices?.getUserMedia) {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    } catch {
      micDenied = true
    }
  }
  const mimeType = pickMime(Boolean(micStream))
  if (!mimeType) {
    micStream?.getTracks().forEach((track) => track.stop())
    return null
  }
  if (micDenied) options.onMicDenied()

  const canvasStream = options.canvas.captureStream(30)
  const mixed = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...(micStream?.getAudioTracks() ?? []),
  ])
  const recorder = new MediaRecorder(mixed, {
    mimeType,
    videoBitsPerSecond: 8_000_000,
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  recorder.onstop = () => {
    for (const track of mixed.getTracks()) track.stop()
    const blob = new Blob(chunks, { type: "video/webm" })
    if (blob.size > 0) downloadBlob(blob, options.filename)
    options.onDone()
  }
  recorder.start(250)
  const timeout = window.setTimeout(() => {
    if (recorder.state !== "inactive") recorder.stop()
  }, options.maxSeconds * 1000)

  return {
    stop: () => {
      window.clearTimeout(timeout)
      if (recorder.state !== "inactive") recorder.stop()
    },
  }
}
