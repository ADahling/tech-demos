import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { WebGPURenderer, type WebGPURendererParameters } from "three/webgpu"

import { createBalls, type ThrowKind } from "./balls"
import { CREAM, FRAMES, GOLD, PINK, meshLongSide, type FrameId } from "./brand"
import { decodeDepthFile, meshSize, resample, type DepthGrid } from "./depth"
import { buildPhotoMesh, type PhotoMesh } from "./mesh"
import { createPaint } from "./paint"
import { canvasToPng, downloadBlob, pickWebmMime, timestamp } from "./record"
import { drawWatermark } from "./watermark"

type FrameTrack = MediaStreamTrack & { requestFrame?: () => void }

export type PlaygroundOptions = {
  host: HTMLElement
  preferWebGPU: boolean
  software: boolean
  frame: FrameId
  badge: CanvasImageSource
  onContextLost?: () => void
}

function webglRenderer(canvas: HTMLCanvasElement, software: boolean): WebGPURenderer {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    depth: true,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: software ? "low-power" : "high-performance",
  })
  if (!gl) throw new Error("WebGL is unavailable")
  const parameters = {
    canvas,
    antialias: true,
    alpha: false,
    forceWebGL: true,
    context: gl,
  } as WebGPURendererParameters
  return new WebGPURenderer(parameters)
}

function studioTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 8
  canvas.height = 256
  const ctx = canvas.getContext("2d")
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256)
    gradient.addColorStop(0, "#3a1828")
    gradient.addColorStop(0.42, "#1a1016")
    gradient.addColorStop(1, "#2c1810")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 8, 256)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export class Playground {
  readonly backend: "webgpu" | "webgl"
  private readonly renderer: WebGPURenderer
  private readonly scene = new THREE.Scene()
  private readonly camera: THREE.OrthographicCamera
  private readonly controls: OrbitControls
  private readonly balls: ReturnType<typeof createBalls>
  private readonly paint: ReturnType<typeof createPaint>
  private readonly key = new THREE.DirectionalLight("#fff4e8", 0)
  private readonly hemi = new THREE.HemisphereLight("#ffe8d2", "#3a1428", 0.35)
  private readonly spots: THREE.SpotLight[]
  private readonly timer = new THREE.Timer()
  private readonly raycaster = new THREE.Raycaster()
  private readonly pointer = new THREE.Vector2()
  private readonly host: HTMLElement
  private readonly software: boolean
  private readonly badge: CanvasImageSource
  private readonly observer: ResizeObserver
  private canvas: HTMLCanvasElement
  private photo: PhotoMesh | null = null
  private surface: THREE.Mesh | null = null
  private texture: THREE.Texture | null = null
  private material: THREE.MeshStandardMaterial | null = null
  private frame: FrameId
  private relight = 0.4
  private lightAngle = 38
  private spotsOn = true
  private throwKind: ThrowKind = "glow"
  private dragging = false
  private readonly restOffset = new THREE.Vector3()
  private readonly view = new THREE.Vector2()
  private exporting = false
  private disposed = false
  private composite: HTMLCanvasElement | null = null
  private compositeCtx: CanvasRenderingContext2D | null = null
  private captureSource: CanvasImageSource | null = null
  private captureVideo: HTMLVideoElement | null = null
  private captureStream: MediaStream | null = null
  private frameTrack: FrameTrack | null = null

  private constructor(renderer: WebGPURenderer, canvas: HTMLCanvasElement, options: PlaygroundOptions, backend: "webgpu" | "webgl") {
    this.renderer = renderer
    this.canvas = canvas
    this.host = options.host
    this.software = options.software
    this.badge = options.badge
    this.frame = options.frame
    this.backend = backend
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.05, 80)
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minPolarAngle = Math.PI / 2 - 0.14
    this.controls.maxPolarAngle = Math.PI / 2 + 0.08
    this.controls.minAzimuthAngle = -0.22
    this.controls.maxAzimuthAngle = 0.28
    this.scene.background = studioTexture()
    this.scene.add(this.hemi)
    this.key.castShadow = !options.software
    this.key.shadow.mapSize.set(1024, 1024)
    this.key.shadow.bias = -0.0008
    this.key.shadow.normalBias = 0.02
    this.scene.add(this.key)
    this.scene.add(this.key.target)
    this.spots = [PINK, CREAM, GOLD].map((color) => {
      const spot = new THREE.SpotLight(color, 0, 0, 0.62, 0.5, 1.4)
      spot.castShadow = false
      this.scene.add(spot)
      this.scene.add(spot.target)
      return spot
    })
    this.paint = createPaint(this.scene)
    this.balls = createBalls(this.scene, (hit) => this.paint.add(hit))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = !options.software
    renderer.setAnimationLoop(() => this.tick())
    this.bindPointer()
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault()
      options.onContextLost?.()
    })
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(options.host)
    this.resize()
  }

  static async mount(options: PlaygroundOptions): Promise<Playground> {
    const canvas = document.createElement("canvas")
    canvas.className = "block h-full w-full touch-none"
    options.host.replaceChildren(canvas)
    const wantGPU = options.preferWebGPU
    try {
      const renderer = wantGPU
        ? new WebGPURenderer({ canvas, antialias: true, alpha: false })
        : webglRenderer(canvas, options.software)
      await renderer.init()
      return new Playground(renderer, canvas, options, wantGPU ? "webgpu" : "webgl")
    } catch (error) {
      if (!wantGPU) throw error
      canvas.remove()
      const fallback = document.createElement("canvas")
      fallback.className = "block h-full w-full touch-none"
      options.host.replaceChildren(fallback)
      const renderer = webglRenderer(fallback, options.software)
      await renderer.init()
      return new Playground(renderer, fallback, options, "webgl")
    }
  }

  setFrame(frame: FrameId): void {
    this.frame = frame
    this.resize()
  }

  setRelight(value: number): void {
    this.relight = value
    this.applyLights()
  }

  setLightAngle(degrees: number): void {
    this.lightAngle = degrees
    this.applyLights()
  }

  setSpots(on: boolean): void {
    this.spotsOn = on
    this.applyLights()
  }

  setThrowKind(kind: ThrowKind): void {
    this.throwKind = kind
  }

  setPhoto(image: CanvasImageSource, depth: DepthGrid): void {
    if (this.disposed) return
    const built = buildPhotoMesh(depth.u, depth.width, depth.height)
    this.texture?.dispose()
    this.surface?.geometry.dispose()
    if (this.surface) this.scene.remove(this.surface)
    const texture = new THREE.Texture(image)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.anisotropy = this.renderer.getMaxAnisotropy()
    texture.needsUpdate = true
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: new THREE.Color("#ffffff"),
      roughness: 0.72,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(built.geometry, material)
    mesh.castShadow = !this.software
    mesh.receiveShadow = !this.software
    this.scene.add(mesh)
    this.texture = texture
    this.material = material
    this.surface = mesh
    this.photo = built
    this.camera.far = Math.max(40, built.zSubject * 24)
    this.camera.updateProjectionMatrix()
    this.balls.clear()
    this.paint.clear()
    this.balls.setSurface(built)
    this.applyLights()
    this.reframe(true)
  }

  async loadTurbo(imageUrl: string, depthUrl: string): Promise<void> {
    const [image, depthBuffer] = await Promise.all([
      loadImage(imageUrl),
      fetch(depthUrl).then((response) => {
        if (!response.ok) throw new Error("Turbo's depth map is missing")
        return response.arrayBuffer()
      }),
    ])
    const grid = decodeDepthFile(depthBuffer)
    const target = meshSize(image.naturalWidth, image.naturalHeight, meshLongSide(this.software, this.host.clientWidth))
    const fitted =
      target.width === grid.width && target.height === grid.height
        ? grid
        : {
            u: resample(grid.u, grid.width, grid.height, target.width, target.height),
            width: target.width,
            height: target.height,
          }
    this.setPhoto(image, fitted)
  }

  canRecord(): boolean {
    return pickWebmMime() !== null
  }

  async snapshot(): Promise<void> {
    const frame = FRAMES[this.frame]
    await this.withExport(frame.width, frame.height, async () => {
      const blob = await canvasToPng(this.composite!)
      downloadBlob(blob, `dahling-photo-3d-${timestamp()}.png`)
    })
  }

  async record(onSecondsLeft: (seconds: number) => void): Promise<void> {
    const mimeType = pickWebmMime()
    if (!mimeType) {
      throw new Error("This browser cannot record a WebM clip. A PNG snapshot still works.")
    }
    const frame = FRAMES[this.frame]
    await this.withExport(frame.width, frame.height, async () => {
      const canvas = this.composite
      if (!canvas) return
      const stream = canvas.captureStream(0)
      const track = stream.getVideoTracks()[0] as FrameTrack | undefined
      this.frameTrack = track ?? null
      track?.requestFrame?.()
      const chunks: Blob[] = []
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 12_000_000 })
      const stopped = new Promise<void>((resolve, reject) => {
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data)
        }
        recorder.onerror = () => reject(new Error("The recording stopped early."))
        recorder.onstop = () => resolve()
      })
      recorder.start(200)
      await countdown(10, onSecondsLeft)
      if (recorder.state !== "inactive") recorder.stop()
      await stopped
      for (const mediaTrack of stream.getTracks()) mediaTrack.stop()
      this.frameTrack = null
      const blob = new Blob(chunks, { type: "video/webm" })
      if (blob.size === 0) throw new Error("The clip came out empty.")
      downloadBlob(blob, `dahling-photo-3d-${timestamp()}.webm`)
    })
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.observer.disconnect()
    this.renderer.setAnimationLoop(null)
    this.controls.dispose()
    this.balls.clear()
    this.paint.dispose()
    this.texture?.dispose()
    this.surface?.geometry.dispose()
    this.material?.dispose()
    this.stopCapture()
    this.timer.dispose()
    this.renderer.dispose()
    this.canvas.remove()
  }

  private bindPointer(): void {
    let downX = 0
    let downY = 0
    let armed = false
    this.canvas.addEventListener("pointerdown", (event) => {
      armed = true
      downX = event.clientX
      downY = event.clientY
      this.dragging = true
    })
    const release = () => {
      this.dragging = false
    }
    this.canvas.addEventListener("pointerup", (event) => {
      release()
      if (!armed || this.exporting) return
      armed = false
      const dx = event.clientX - downX
      const dy = event.clientY - downY
      if (dx * dx + dy * dy > 81) {
        this.restOffset.copy(this.camera.position).sub(this.controls.target)
        return
      }
      this.throwAt(event.clientX, event.clientY)
    })
    this.canvas.addEventListener("pointercancel", () => {
      armed = false
      release()
    })
    this.canvas.addEventListener("contextmenu", (event) => event.preventDefault())
  }

  private throwAt(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    this.pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    this.raycaster.setFromCamera(this.pointer, this.camera)
    this.balls.throwBall(this.camera.position.clone(), this.raycaster.ray.direction.clone(), this.throwKind)
  }

  private resize(): void {
    if (this.exporting || this.disposed) return
    const width = Math.max(1, this.host.clientWidth)
    const height = Math.max(1, this.host.clientHeight)
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(width, height, false)
    if (this.photo) this.reframe(false)
  }

  private fitFrustum(): void {
    const photo = this.photo
    if (!photo) return
    const halfW = (photo.width / 2 / photo.focal) * photo.zPlane
    const halfH = (photo.height / 2 / photo.focal) * photo.zPlane
    this.renderer.getSize(this.view)
    const viewW = Math.max(1, this.view.x)
    const viewH = Math.max(1, this.view.y)
    let width = halfW * 1.08
    let height = halfH * 1.08
    const viewAspect = viewW / viewH
    if (width / height < viewAspect) width = height * viewAspect
    else height = width / viewAspect
    this.camera.left = -width
    this.camera.right = width
    this.camera.top = height
    this.camera.bottom = -height
    this.camera.updateProjectionMatrix()
  }

  private fitDistance(): number {
    const photo = this.photo
    if (!photo) return 4
    const halfW = (photo.width / 2 / photo.focal) * photo.zSubject
    const halfH = (photo.height / 2 / photo.focal) * photo.zSubject
    const vFov = THREE.MathUtils.degToRad(28)
    const aspect = Math.max(0.2, this.host.clientWidth / Math.max(1, this.host.clientHeight))
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
    const distV = halfH / Math.tan(vFov / 2)
    const distH = halfW / Math.tan(hFov / 2)
    return Math.max(distV, distH) * 1.04
  }

  private reframe(reset: boolean): void {
    const photo = this.photo
    if (!photo) return
    const dist = this.fitDistance()
    const target = new THREE.Vector3(0, 0, -photo.zSubject)
    const offset = new THREE.Vector3()
    if (reset) {
      offset.setFromSpherical(new THREE.Spherical(dist, Math.PI / 2 - 0.035, 0.045))
    } else {
      offset.copy(this.camera.position).sub(this.controls.target)
      if (offset.lengthSq() < 1e-6) offset.set(0, 0, dist)
      const current = offset.length()
      if (current < dist * 0.98) offset.setLength(dist)
    }
    this.restOffset.copy(offset)
    this.fitFrustum()
    this.controls.target.copy(target)
    this.camera.position.copy(target).add(offset)
    this.camera.lookAt(target)
    this.controls.minDistance = dist * 0.4
    this.controls.maxDistance = dist * 3.2
    this.controls.update()
  }

  private applyLights(): void {
    const photo = this.photo
    const mix = this.relight
    if (this.material) this.material.emissiveIntensity = 1 - mix * 0.22
    this.hemi.intensity = 0.16 + mix * 0.1
    this.key.intensity = mix * 0.7
    const unit = photo?.zSubject ?? 2
    const angle = THREE.MathUtils.degToRad(this.lightAngle)
    this.key.position.set(Math.sin(angle) * unit * 1.5, unit * 0.85, -unit + Math.cos(angle) * unit * 1.35)
    this.key.target.position.set(0, 0.05 * unit, -unit)
    const shadow = unit * 1.7
    this.key.shadow.camera.left = -shadow
    this.key.shadow.camera.right = shadow
    this.key.shadow.camera.top = shadow
    this.key.shadow.camera.bottom = -shadow
    this.key.shadow.camera.near = 0.05
    this.key.shadow.camera.far = unit * 8
    this.key.shadow.camera.updateProjectionMatrix()
    const spotPower = this.spotsOn ? mix * 3.2 * unit * unit : 0
    const positions = [
      new THREE.Vector3(-unit * 1.15, unit * 0.45, -unit * 0.15),
      new THREE.Vector3(0, unit * 1.25, -unit * 0.05),
      new THREE.Vector3(unit * 1.15, unit * 0.35, -unit * 0.25),
    ]
    this.spots.forEach((spot, index) => {
      const position = positions[index] ?? new THREE.Vector3()
      spot.intensity = spotPower
      spot.distance = unit * 7
      spot.position.copy(position)
      spot.target.position.set(0, 0, -unit)
    })
  }

  private tick(): void {
    if (this.disposed) return
    this.timer.update()
    const dt = Math.min(this.timer.getDelta(), 0.05)
    if (!this.dragging && !this.exporting && this.photo) {
      const offset = this.restOffset.clone()
      const sway = Math.sin(this.timer.getElapsed() * 0.28) * 0.032
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), sway)
      this.camera.position.copy(this.controls.target).add(offset)
    }
    this.controls.update()
    this.balls.step(dt)
    this.paint.step(dt, this.balls.unit)
    this.renderer.render(this.scene, this.camera)
    this.paintComposite()
  }

  private paintComposite(): void {
    const ctx = this.compositeCtx
    const canvas = this.composite
    const source = this.captureSource
    if (!ctx || !canvas || !source) return
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
    drawWatermark(ctx, this.badge, canvas.width, canvas.height)
    this.frameTrack?.requestFrame?.()
  }

  private async withExport(width: number, height: number, run: () => Promise<void>): Promise<void> {
    this.exporting = true
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) {
      this.exporting = false
      throw new Error("Could not prepare the export frame")
    }
    this.composite = canvas
    this.compositeCtx = ctx
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(width, height, false)
    if (this.photo) this.reframe(false)
    await nextFrame()
    await nextFrame()
    this.captureSource = await this.readableSource()
    this.paintComposite()
    try {
      await run()
    } finally {
      this.captureSource = null
      this.composite = null
      this.compositeCtx = null
      this.frameTrack = null
      this.stopCapture()
      this.exporting = false
      this.resize()
    }
  }

  private async readableSource(): Promise<CanvasImageSource> {
    const ctx = this.compositeCtx
    const canvas = this.composite
    if (!ctx || !canvas) return this.renderer.domElement
    this.renderer.render(this.scene, this.camera)
    ctx.drawImage(this.renderer.domElement, 0, 0, canvas.width, canvas.height)
    if (!isBlank(ctx, canvas.width, canvas.height)) return this.renderer.domElement
    await this.attachCaptureVideo()
    await nextFrame()
    await nextFrame()
    return this.captureVideo ?? this.renderer.domElement
  }

  private async attachCaptureVideo(): Promise<void> {
    if (this.captureVideo) return
    const stream = this.renderer.domElement.captureStream(30)
    const video = document.createElement("video")
    video.muted = true
    video.playsInline = true
    video.srcObject = stream
    await video.play()
    this.captureStream = stream
    this.captureVideo = video
  }

  private stopCapture(): void {
    this.captureVideo?.pause()
    this.captureVideo = null
    this.captureStream?.getTracks().forEach((track) => track.stop())
    this.captureStream = null
  }
}

function isBlank(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const spots: Array<[number, number]> = [
    [0.5, 0.5],
    [0.5, 0.38],
    [0.32, 0.5],
    [0.68, 0.5],
  ]
  for (const [fx, fy] of spots) {
    const pixel = ctx.getImageData(Math.floor(width * fx), Math.floor(height * fy), 1, 1).data
    const alpha = pixel[3] ?? 0
    const sum = (pixel[0] ?? 0) + (pixel[1] ?? 0) + (pixel[2] ?? 0)
    if (alpha > 0 && sum > 18) return false
  }
  return true
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => window.requestAnimationFrame(() => resolve()))
}

function countdown(seconds: number, onSecondsLeft: (seconds: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let left = seconds
    onSecondsLeft(left)
    const timer = window.setInterval(() => {
      left -= 1
      onSecondsLeft(Math.max(left, 0))
      if (left <= 0) {
        window.clearInterval(timer)
        resolve()
      }
    }, 1000)
  })
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Could not open the photo"))
    image.src = url
  })
}

export async function preparePhoto(file: Blob): Promise<HTMLImageElement> {
  const bitmap = await createImageBitmap(file)
  const longest = Math.max(bitmap.width, bitmap.height)
  const scale = Math.min(1, 2048 / longest)
  const width = Math.max(2, Math.round(bitmap.width * scale))
  const height = Math.max(2, Math.round(bitmap.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    bitmap.close()
    throw new Error("Could not read that photo")
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result)
      else reject(new Error("Could not read that photo"))
    }, "image/jpeg", 0.92)
  })
  const url = URL.createObjectURL(blob)
  try {
    return await loadImage(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}
