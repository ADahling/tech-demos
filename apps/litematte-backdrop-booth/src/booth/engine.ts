import { createCompositor, createLiteMatte } from "litematte"
import type { Compositor, LiteMatte, SegmentResult } from "litematte"

import { modelUrl, wasmUrl } from "@/booth/assets"
import { drawBackdrop } from "@/booth/backdrops"
import { coverCrop } from "@/booth/frame"
import { drawLowerThird } from "@/booth/lowerThird"
import { softenMask } from "@/booth/mask"
import { noticeForCapability } from "@/booth/notices"
import type { BoothNotice, EngineSettings, PresetId } from "@/booth/types"
import { assertNever, FRAMINGS } from "@/booth/types"

export type MediaSource =
  | { kind: "video"; video: HTMLVideoElement }
  | { kind: "image"; image: HTMLImageElement }

type EngineOptions = {
  video: HTMLVideoElement
  before: HTMLCanvasElement
  after: HTMLCanvasElement
  gl: HTMLCanvasElement
  getSettings: () => EngineSettings
  getMedia: () => MediaSource | null
  getUpload: () => ImageBitmap | null
  onFps: (fps: number) => void
  onReady: () => void
  onError: (notice: BoothNotice) => void
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2"))
  } catch {
    return false
  }
}

function createCompositorPreserved(canvas: HTMLCanvasElement): Compositor {
  const original = canvas.getContext.bind(canvas) as (
    type: string,
    options?: object,
  ) => RenderingContext | null
  const patched = (type: string, options?: object) => {
    if (type === "webgl2" || type === "webgl") {
      return original(type, { ...options, preserveDrawingBuffer: true })
    }
    return original(type, options)
  }
  Object.defineProperty(canvas, "getContext", { configurable: true, value: patched })
  try {
    return createCompositor(canvas)
  } finally {
    Object.defineProperty(canvas, "getContext", { configurable: true, value: original })
  }
}

function sourceSize(media: MediaSource): { width: number; height: number } | null {
  if (media.kind === "video") {
    if (media.video.readyState < 2 || media.video.videoWidth === 0) return null
    return { width: media.video.videoWidth, height: media.video.videoHeight }
  }
  if (media.image.naturalWidth === 0) return null
  return { width: media.image.naturalWidth, height: media.image.naturalHeight }
}

export class BoothEngine {
  private readonly options: EngineOptions
  private running = false
  private busy = false
  private raf = 0
  private needsReset = false
  private reported = false
  private matte: LiteMatte | null = null
  private compositor: Compositor | null = null
  private beforeCtx: CanvasRenderingContext2D | null = null
  private afterCtx: CanvasRenderingContext2D | null = null
  private frames = 0
  private fpsStamp = 0
  private currentBg: ImageBitmap | undefined
  private currentKey = ""
  private ownsBg = false
  private pendingKey = ""
  private appliedUpload: ImageBitmap | null = null
  private epoch = 0

  constructor(options: EngineOptions) {
    this.options = options
  }

  async start(): Promise<void> {
    const epoch = ++this.epoch
    if (!hasWebGL2()) {
      this.options.onError(noticeForCapability("webgl"))
      return
    }
    this.beforeCtx = this.options.before.getContext("2d", { willReadFrequently: true })
    this.afterCtx = this.options.after.getContext("2d")
    if (!this.beforeCtx || !this.afterCtx) {
      this.options.onError(noticeForCapability("webgl"))
      return
    }
    let matte: LiteMatte
    try {
      matte = await createLiteMatte({
        modelUrl,
        wasmPaths: wasmUrl,
        threads: 1,
      })
    } catch (error) {
      console.error(error)
      if (epoch === this.epoch) this.options.onError(noticeForCapability("wasm"))
      return
    }
    if (epoch !== this.epoch) {
      matte.dispose()
      return
    }
    let compositor: Compositor
    try {
      compositor = createCompositorPreserved(this.options.gl)
    } catch (error) {
      console.error(error)
      matte.dispose()
      if (epoch === this.epoch) this.options.onError(noticeForCapability("webgl"))
      return
    }
    if (epoch !== this.epoch) {
      matte.dispose()
      compositor.dispose()
      return
    }
    this.matte = matte
    this.compositor = compositor
    this.running = true
    this.fpsStamp = performance.now()
    void document.fonts.ready.then(() => {
      if (this.currentKey.startsWith("preset:")) {
        this.currentKey = ""
        this.pendingKey = ""
      }
    })
    this.options.onReady()
    const tick = () => {
      if (!this.running) return
      this.raf = requestAnimationFrame(tick)
      if (this.busy || document.hidden) return
      const settings = this.options.getSettings()
      const media = this.options.getMedia()
      if (!media) return
      const size = sourceSize(media)
      if (!size) return
      const frame = this.drawFrame(media, size.width, size.height, settings)
      if (!frame || !this.matte) return
      if (this.needsReset) {
        this.matte.reset()
        this.needsReset = false
      }
      this.busy = true
      void this.matte
        .segment(frame.data, frame.width, frame.height)
        .then((result) => {
          if (!this.running) return
          this.paint(this.options.getSettings(), result, frame.width, frame.height)
          this.noteFps()
        })
        .catch((error: unknown) => {
          console.error(error)
          if (!this.reported) {
            this.reported = true
            this.options.onError(noticeForCapability("wasm"))
          }
        })
        .finally(() => {
          this.busy = false
        })
    }
    this.raf = requestAnimationFrame(tick)
  }

  reset(): void {
    this.needsReset = true
  }

  stop(): void {
    this.epoch += 1
    this.running = false
    if (this.raf) cancelAnimationFrame(this.raf)
    this.compositor?.dispose()
    this.matte?.dispose()
    this.compositor = null
    this.matte = null
    if (this.ownsBg) this.currentBg?.close()
    this.currentBg = undefined
    this.ownsBg = false
  }

  private drawFrame(
    media: MediaSource,
    srcW: number,
    srcH: number,
    settings: EngineSettings,
  ): ImageData | null {
    const ctx = this.beforeCtx
    if (!ctx) return null
    const { width, height } = FRAMINGS[settings.framing]
    if (this.options.before.width !== width || this.options.before.height !== height) {
      this.options.before.width = width
      this.options.before.height = height
      this.needsReset = true
    }
    const crop = coverCrop(srcW, srcH, width, height)
    ctx.save()
    ctx.imageSmoothingEnabled = true
    if (settings.mirror) {
      ctx.translate(width, 0)
      ctx.scale(-1, 1)
    }
    const source = media.kind === "video" ? media.video : media.image
    ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height)
    ctx.restore()
    let frame: ImageData
    try {
      frame = ctx.getImageData(0, 0, width, height)
    } catch (error) {
      console.error(error)
      return null
    }
    // Drawn after the sample so the matte never sees the name plate.
    // The before canvas sits above the composite in the comparison, so the
    // plate has to be on both sides or the split cuts it in half.
    if (settings.lowerThird) {
      drawLowerThird(ctx, width, height, settings.name, settings.detail)
    }
    return frame
  }

  private paint(settings: EngineSettings, result: SegmentResult, width: number, height: number): void {
    const compositor = this.compositor
    const ctx = this.afterCtx
    if (!compositor || !ctx) return
    const mask = softenMask(result.mask, result.width, result.height, settings.softness)
    const background = this.backgroundFor(settings, width, height)
    compositor.render(
      this.options.before,
      mask,
      result.width,
      result.height,
      background,
    )
    if (this.options.after.width !== width || this.options.after.height !== height) {
      this.options.after.width = width
      this.options.after.height = height
    }
    ctx.drawImage(this.options.gl, 0, 0, width, height)
    if (settings.lowerThird) {
      drawLowerThird(ctx, width, height, settings.name, settings.detail)
    }
  }

  private backgroundFor(
    settings: EngineSettings,
    width: number,
    height: number,
  ): ImageBitmap | undefined {
    const choice = settings.backdrop
    switch (choice.kind) {
      case "blur":
        if (this.currentKey !== "blur") this.adopt(undefined, "blur", false)
        return undefined
      case "upload":
        return this.uploadBackground()
      case "solid":
        return this.generatedBackground(
          `solid:${choice.color.toLowerCase()}:${width}x${height}`,
          () => this.paintSolid(choice.color, width, height),
        )
      case "preset":
        return this.generatedBackground(`preset:${choice.id}:${width}x${height}`, () =>
          this.paintPreset(choice.id, width, height),
        )
      default:
        return assertNever(choice)
    }
  }

  private uploadBackground(): ImageBitmap | undefined {
    const upload = this.options.getUpload()
    if (!upload) {
      if (this.currentKey !== "upload:empty") this.adopt(undefined, "upload:empty", false)
      this.appliedUpload = null
      return undefined
    }
    if (this.appliedUpload !== upload) {
      this.appliedUpload = upload
      this.adopt(upload, "upload", false)
    }
    return this.currentBg
  }

  private generatedBackground(key: string, paint: () => Promise<ImageBitmap>): ImageBitmap | undefined {
    if (this.currentKey === key) return this.currentBg
    if (this.pendingKey !== key) {
      this.pendingKey = key
      void paint()
        .then((bitmap) => {
          if (this.pendingKey !== key) {
            bitmap.close()
            return
          }
          this.adopt(bitmap, key, true)
        })
        .catch((error: unknown) => {
          console.error(error)
          if (this.pendingKey === key) this.pendingKey = ""
        })
    }
    return this.currentBg
  }

  private async paintSolid(color: string, width: number, height: number): Promise<ImageBitmap> {
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(2, Math.min(32, width))
    canvas.height = Math.max(2, Math.min(32, height))
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Could not draw a solid backdrop")
    ctx.fillStyle = color
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    return createImageBitmap(canvas)
  }

  private async paintPreset(id: PresetId, width: number, height: number): Promise<ImageBitmap> {
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Could not draw a backdrop")
    drawBackdrop(ctx, id, width, height)
    return createImageBitmap(canvas)
  }

  private adopt(bitmap: ImageBitmap | undefined, key: string, own: boolean): void {
    if (this.ownsBg && this.currentBg && this.currentBg !== bitmap) this.currentBg.close()
    this.currentBg = bitmap
    this.currentKey = key
    this.ownsBg = own && Boolean(bitmap)
  }

  private noteFps(): void {
    this.frames += 1
    const now = performance.now()
    const elapsed = now - this.fpsStamp
    if (elapsed < 500) return
    this.options.onFps(Math.round((this.frames * 1000) / elapsed))
    this.frames = 0
    this.fpsStamp = now
  }
}
