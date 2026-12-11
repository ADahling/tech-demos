export const CLIP_SECONDS = 8

export function pickRecorderMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null
  const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? null
}

export function recordCanvas(
  canvas: HTMLCanvasElement,
  seconds: number,
  mime: string,
  onTick?: (t: number) => void,
): Promise<Blob> {
  const stream = canvas.captureStream(30)
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 })
  const chunks: Blob[] = []
  return new Promise((resolve, reject) => {
    rec.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data)
    }
    rec.onerror = () => {
      stream.getTracks().forEach((track) => track.stop())
      reject(new Error("The recorder stopped."))
    }
    rec.onstop = () => {
      stream.getTracks().forEach((track) => track.stop())
      resolve(new Blob(chunks, { type: "video/webm" }))
    }
    rec.start(200)
    const started = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / (seconds * 1000))
      onTick?.(t)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    window.setTimeout(() => {
      cancelAnimationFrame(raf)
      if (rec.state !== "inactive") rec.stop()
    }, seconds * 1000 + 120)
  })
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function savePng(canvas: HTMLCanvasElement, name: string) {
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, name)
  }, "image/png")
}
