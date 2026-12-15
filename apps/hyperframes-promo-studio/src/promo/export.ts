import type { HyperframesPlayer } from "@hyperframes/player"
import {
  createContext,
  destroyContext,
  domToCanvas,
  type Context,
} from "modern-screenshot"
import { ArrayBufferTarget, Muxer } from "mp4-muxer"
import { DURATION_SECONDS, STILL_TIME } from "./types"

export const EXPORT_FPS = 24

export type ExportKind = "mp4" | "webm" | "none"

export type ClipExport = {
  blob: Blob
  extension: "mp4" | "webm"
  note: string | null
}

type Progress = (fraction: number, label: string) => void

const FRAME_COUNT = DURATION_SECONDS * EXPORT_FPS

export function detectExportKind(): ExportKind {
  if (typeof VideoEncoder !== "undefined") return "mp4"
  if (typeof MediaRecorder !== "undefined") {
    const canvas = document.createElement("canvas")
    if (typeof canvas.captureStream === "function") return "webm"
  }
  return "none"
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function throwIfAborted(signal: AbortSignal) {
  if (signal.aborted) {
    throw new DOMException("The export was cancelled.", "AbortError")
  }
}

function whenReady(player: HyperframesPlayer): Promise<void> {
  if (player.ready) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error("The promo took too long to open. Try the download again."))
    }, 15000)
    const finish = () => {
      window.clearTimeout(timer)
      resolve()
    }
    player.addEventListener("ready", finish, { once: true })
    player.addEventListener(
      "error",
      () => {
        window.clearTimeout(timer)
        reject(new Error("The promo could not open in this browser."))
      },
      { once: true },
    )
  })
}

async function stageOf(player: HyperframesPlayer): Promise<HTMLElement> {
  const doc = player.iframeElement.contentDocument
  if (!doc) {
    throw new Error("This browser is keeping the promo frame private, so it cannot be saved.")
  }
  const stage = doc.getElementById("stage")
  if (!stage) throw new Error("The promo frame is not ready yet.")
  await doc.fonts.ready
  await Promise.all([...doc.images].map((image) => image.decode().catch(() => undefined)))
  return stage
}

async function seekTo(player: HyperframesPlayer, time: number) {
  player.pause()
  player.seek(time)
  const started = performance.now()
  await new Promise<void>((resolve) => {
    const tick = () => {
      if (Math.abs(player.currentTime - time) < 0.04 || performance.now() - started > 450) {
        resolve()
        return
      }
      window.requestAnimationFrame(tick)
    }
    window.requestAnimationFrame(tick)
  })
  const view = player.iframeElement.contentWindow as
    | (Window & {
        __timelines?: Record<string, { time: (value?: number) => number }>
      })
    | null
  const timeline = view?.__timelines?.promo
  if (timeline && Math.abs(player.currentTime - time) > 0.08) {
    timeline.time(time)
  }
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
  })
}

async function shotContext(
  stage: HTMLElement,
  width: number,
  height: number,
): Promise<Context<HTMLElement>> {
  return createContext(stage, {
    width,
    height,
    scale: 1,
    backgroundColor: null,
    autoDestruct: false,
  })
}

async function paint(context: Context<HTMLElement>, canvas: HTMLCanvasElement) {
  const shot = await domToCanvas(context)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("This browser could not draw the frame.")
  ctx.drawImage(shot, 0, 0, canvas.width, canvas.height)
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}

async function pickEncoderConfig(width: number, height: number): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === "undefined") return null
  const codecs = ["avc1.4d0028", "avc1.640028", "avc1.42E01E"]
  const accelerations = ["no-preference", "prefer-software"] as const
  for (const hardwareAcceleration of accelerations) {
    for (const codec of codecs) {
      const config: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate: 8_000_000,
        framerate: EXPORT_FPS,
        avc: { format: "avc" },
        hardwareAcceleration,
        latencyMode: "realtime",
      }
      try {
        const support = await VideoEncoder.isConfigSupported(config)
        if (support.supported) return config
      } catch {
        continue
      }
    }
  }
  return null
}

async function encodeMp4(
  player: HyperframesPlayer,
  context: Context<HTMLElement>,
  width: number,
  height: number,
  signal: AbortSignal,
  onProgress: Progress,
): Promise<Blob> {
  const encoderConfig = await pickEncoderConfig(width, height)
  if (!encoderConfig) throw new Error("mp4-unsupported")
  const canvas = makeCanvas(width, height)
  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    video: { codec: "avc", width, height, frameRate: EXPORT_FPS },
    fastStart: "in-memory",
  })
  let encoderError: Error | null = null
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta)
    },
    error: (error) => {
      encoderError = error instanceof Error ? error : new Error(String(error))
    },
  })
  encoder.configure(encoderConfig)

  try {
    for (let index = 0; index < FRAME_COUNT; index += 1) {
      throwIfAborted(signal)
      if (encoderError) throw encoderError
      await seekTo(player, index / EXPORT_FPS)
      await paint(context, canvas)
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((index * 1_000_000) / EXPORT_FPS),
        duration: Math.round(1_000_000 / EXPORT_FPS),
      })
      encoder.encode(frame, { keyFrame: index % EXPORT_FPS === 0 })
      frame.close()
      if (encoder.encodeQueueSize > 6) {
        await new Promise<void>((resolve) => {
          encoder.addEventListener("dequeue", () => resolve(), { once: true })
        })
      }
      onProgress((index + 1) / FRAME_COUNT, `Painting frame ${index + 1} of ${FRAME_COUNT}`)
    }
    await encoder.flush()
    if (encoderError) throw encoderError
    muxer.finalize()
    return new Blob([target.buffer], { type: "video/mp4" })
  } finally {
    if (encoder.state !== "closed") encoder.close()
  }
}

function webmMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null
  const candidates = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) ?? null
}

async function encodeWebm(
  player: HyperframesPlayer,
  context: Context<HTMLElement>,
  width: number,
  height: number,
  signal: AbortSignal,
  onProgress: Progress,
): Promise<Blob> {
  const mime = webmMime()
  if (!mime) throw new Error("webm-unsupported")
  const canvas = makeCanvas(width, height)
  const holder = document.createElement("div")
  holder.style.position = "fixed"
  holder.style.left = "0"
  holder.style.top = "0"
  holder.style.width = "0"
  holder.style.height = "0"
  holder.style.overflow = "hidden"
  holder.style.pointerEvents = "none"
  holder.append(canvas)
  document.body.append(holder)
  try {
    await seekTo(player, 0)
    await paint(context, canvas)
    const stream = canvas.captureStream(EXPORT_FPS)
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 8_000_000,
    })
    const chunks: Blob[] = []
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) chunks.push(event.data)
    })
    const stopped = new Promise<void>((resolve, reject) => {
      recorder.addEventListener("stop", () => resolve(), { once: true })
      recorder.addEventListener(
        "error",
        () => reject(new Error("The recording stopped before the clip finished.")),
        { once: true },
      )
    })
    recorder.start(200)
    player.play()
    const started = performance.now()
    const durationMs = DURATION_SECONDS * 1000
    try {
      while (performance.now() - started < durationMs) {
        throwIfAborted(signal)
        await paint(context, canvas)
        onProgress(
          Math.min(1, (performance.now() - started) / durationMs),
          "Recording the clip",
        )
      }
    } finally {
      player.pause()
      if (recorder.state !== "inactive") recorder.stop()
      await stopped
      stream.getTracks().forEach((track) => track.stop())
    }
    if (chunks.length === 0) throw new Error("The recording came back empty.")
    return new Blob(chunks, { type: mime })
  } finally {
    holder.remove()
  }
}

export async function exportClip(
  player: HyperframesPlayer,
  options: {
    width: number
    height: number
    signal: AbortSignal
    onProgress: Progress
  },
): Promise<ClipExport> {
  const { width, height, signal, onProgress } = options
  await whenReady(player)
  throwIfAborted(signal)
  player.pause()
  const stage = await stageOf(player)
  const context = await shotContext(stage, width, height)
  try {
    try {
      const blob = await encodeMp4(player, context, width, height, signal, onProgress)
      return { blob, extension: "mp4", note: null }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") throw error
      const message = error instanceof Error ? error.message : ""
      if (message !== "mp4-unsupported" && message !== "") {
        onProgress(0, "Switching to a WebM recording")
      }
      const blob = await encodeWebm(player, context, width, height, signal, onProgress)
      return {
        blob,
        extension: "webm",
        note: "Saved a WebM clip. This browser could not write an MP4.",
      }
    }
  } finally {
    destroyContext(context)
  }
}

export async function exportStill(
  player: HyperframesPlayer,
  options: { width: number; height: number; signal: AbortSignal; onProgress: Progress },
): Promise<Blob> {
  const { width, height, signal, onProgress } = options
  onProgress(0.2, "Saving a still")
  await whenReady(player)
  throwIfAborted(signal)
  const stage = await stageOf(player)
  const context = await shotContext(stage, width, height)
  try {
    await seekTo(player, STILL_TIME)
    onProgress(0.7, "Saving a still")
    const shot = await domToCanvas(context)
    const blob = await new Promise<Blob>((resolve, reject) => {
      shot.toBlob((value) => {
        if (value) resolve(value)
        else reject(new Error("This browser could not save a still."))
      }, "image/png")
    })
    onProgress(1, "Saving a still")
    return blob
  } finally {
    destroyContext(context)
  }
}
