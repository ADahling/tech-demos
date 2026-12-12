import { drawWatermark } from "./watermark"

const MIME_CANDIDATES = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]

export function pickWebmMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null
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

export function compositeFrame(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  badge: CanvasImageSource,
  width: number,
  height: number,
): void {
  ctx.drawImage(source, 0, 0, width, height)
  drawWatermark(ctx, badge, width, height)
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Could not save the PNG"))
    }, "image/png")
  })
}

export type ClipHandle = {
  stop: () => void
}

export function startClip(options: {
  canvas: HTMLCanvasElement
  seconds: number
  filename: string
  onDone: () => void
  onError: (message: string) => void
}): ClipHandle | null {
  const mimeType = pickWebmMime()
  if (!mimeType || typeof options.canvas.captureStream !== "function") return null
  const stream = options.canvas.captureStream(30)
  let recorder: MediaRecorder
  try {
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 12_000_000 })
  } catch {
    for (const track of stream.getTracks()) track.stop()
    return null
  }
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data)
  }
  recorder.onerror = () => {
    options.onError("The recording stopped early.")
  }
  recorder.onstop = () => {
    for (const track of stream.getTracks()) track.stop()
    const blob = new Blob(chunks, { type: "video/webm" })
    if (blob.size > 0) downloadBlob(blob, options.filename)
    else options.onError("The clip came out empty.")
    options.onDone()
  }
  recorder.start(200)
  const timeout = window.setTimeout(() => {
    if (recorder.state !== "inactive") recorder.stop()
  }, options.seconds * 1000)
  return {
    stop: () => {
      window.clearTimeout(timeout)
      if (recorder.state !== "inactive") recorder.stop()
    },
  }
}
