import * as THREE from "three"
import { WebGPURenderer } from "three/webgpu"
import { createClothGrid, createTetSphere, createWorld } from "nedo-web-sim"
import type { ClothBody, Collider, GrabHandle, SoftBody, World } from "nedo-web-sim"
import {
  createGeometryFromCloth,
  createGeometryFromTetMesh,
  createThreeBinding,
  getWebGPUDevice,
} from "nedo-web-sim/three"
import type { ThreeBinding } from "nedo-web-sim/three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

import { FABRICS } from "./fabrics"
import type { FabricDef } from "./fabrics"
import {
  BACKGROUNDS,
  PROPS,
  buildPropGroup,
  colliderDescriptors,
  makeBackgroundTexture,
} from "./props"
import { ClothTexturePainter, ensureSerifLoaded } from "./clothTexture"
import { DEFAULT_SETTINGS } from "./types"
import type { BackgroundId, FabricId, PropId, StudioSettings } from "./types"

const CLOTH_SIZE = 1.15
const CLOTH_SPAWN_Y = 1.02
const JELLY_RADIUS = 0.24
const JELLY_SPAWN_Y = 1.08
const GRAVITY = 9.81

interface QualityProfile {
  clothSegments: number
  jellyResolution: number
  shadows: boolean
  /** Whether to set a scene.environment map (triggers a PMREM compute pass). */
  environment: boolean
  maxPixelRatio: number
  solverIterations: number
  /** Upper bound on physics substeps per GPU submission. */
  maxSubsteps: number
}

const FULL_QUALITY: QualityProfile = {
  clothSegments: 40,
  jellyResolution: 6,
  shadows: true,
  environment: true,
  maxPixelRatio: 2,
  solverIterations: 5,
  maxSubsteps: 8,
}

/**
 * Software rasterizers (SwiftShader/llvmpipe) get a lighter scene: Three's
 * PMREM environment pass destroys the SwiftShader device outright, long
 * command buffers trip GPU watchdogs, and every substep costs ~a second.
 */
const SOFTWARE_QUALITY: QualityProfile = {
  clothSegments: 26,
  jellyResolution: 4,
  shadows: false,
  environment: false,
  maxPixelRatio: 1,
  solverIterations: 4,
  maxSubsteps: 1,
}

function isSoftwareAdapter(info: GPUAdapterInfo | undefined): boolean {
  if (!info) return false
  const haystack = `${info.vendor} ${info.architecture} ${info.description}`.toLowerCase()
  return (
    haystack.includes("swiftshader") ||
    haystack.includes("llvmpipe") ||
    haystack.includes("software") ||
    info.vendor === "google"
  )
}

export interface SilkStudioOptions {
  canvas: HTMLCanvasElement
  container: HTMLElement
  onFps: (fps: number) => void
  onFatalError: (message: string) => void
}

interface ActiveBody {
  fabric: FabricDef
  body: ClothBody | SoftBody
  mesh: THREE.Mesh
  binding: ThreeBinding
  material: THREE.MeshPhysicalMaterial
  /** Estimated total mass in kg, used to scale wind force. */
  mass: number
  posCache: Float32Array
}

/**
 * Owns the Three.js WebGPU renderer, the NeDO physics world, and the single
 * draped body. All UI mutations go through the public setters.
 */
export class SilkStudio {
  private readonly canvas: HTMLCanvasElement
  private readonly container: HTMLElement
  private readonly onFps: (fps: number) => void

  private readonly renderer: WebGPURenderer
  private readonly scene = new THREE.Scene()
  private readonly camera: THREE.PerspectiveCamera
  private readonly controls: OrbitControls
  private readonly world: World
  private readonly painter = new ClothTexturePainter()
  private readonly raycaster = new THREE.Raycaster()

  private settings: StudioSettings = structuredClone(DEFAULT_SETTINGS)
  private active: ActiveBody | null = null
  private propGroup: THREE.Group | null = null
  private propColliders: Collider[] = []
  private readonly propMaterial = new THREE.MeshStandardMaterial({
    color: "#fbf7ee",
    roughness: 0.4,
    metalness: 0.05,
  })
  private readonly floor: THREE.Mesh
  private backgroundTexture: THREE.Texture | null = null

  private grabHandle: GrabHandle | null = null
  private readonly dragPlane = new THREE.Plane()
  private activePointerId: number | null = null

  private readPending = false
  private lastReadAt = 0

  private readonly device: GPUDevice
  private readonly quality: QualityProfile
  /** Backpressure: physics is skipped while the previous GPU submission is still in flight. */
  private gpuBusy = false
  private paused = false

  private prevTime = performance.now()
  private fpsAccum = 0
  private fpsFrames = 0
  private fpsLastReport = performance.now()
  private needsSync = true
  private disposed = false

  private pendingSnapshot: ((blob: Blob | null) => void) | null = null

  private readonly resizeObserver: ResizeObserver
  private readonly onFatalError: (message: string) => void
  private deviceLostReported = false
  private readonly offDeviceLost: () => void

  private constructor(
    opts: SilkStudioOptions,
    renderer: WebGPURenderer,
    world: World,
    device: GPUDevice,
    quality: QualityProfile,
  ) {
    this.canvas = opts.canvas
    this.container = opts.container
    this.onFps = opts.onFps
    this.onFatalError = opts.onFatalError
    this.renderer = renderer
    this.world = world
    this.device = device
    this.quality = quality

    // device.lost is the browser's own signal (distinct from the world's
    // "deviceLost" event). Either one stops the loop and asks for a restart.
    void device.lost.then((info) => {
      const detail = info.message || info.reason || "unknown reason"
      this.reportDeviceLost(`The graphics device stopped (${detail}).`)
    })

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40)
    this.camera.position.set(0.05, 0.98, 2.35)

    this.controls = new OrbitControls(this.camera, this.canvas)
    this.controls.target.set(0, 0.48, 0)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minDistance = 1.1
    this.controls.maxDistance = 5
    this.controls.maxPolarAngle = Math.PI * 0.52
    this.controls.enablePan = false
    this.controls.update()

    this.setupLights()

    this.floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 64),
      new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.85 }),
    )
    this.floor.rotation.x = -Math.PI / 2
    this.floor.receiveShadow = true
    this.scene.add(this.floor)

    this.world.addCollider({ type: "plane", normal: [0, 1, 0], offset: 0, friction: 0.55 })

    this.offDeviceLost = this.world.on("deviceLost", ({ message }) => {
      this.reportDeviceLost(`The graphics device was lost (${message}).`)
    })

    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(this.container)
    this.resize()

    this.canvas.style.touchAction = "none"
    this.canvas.addEventListener("pointerdown", this.onPointerDown)
    this.canvas.addEventListener("pointermove", this.onPointerMove)
    window.addEventListener("pointerup", this.onPointerUp)
    window.addEventListener("pointercancel", this.onPointerUp)
  }

  static async create(opts: SilkStudioOptions): Promise<SilkStudio> {
    await ensureSerifLoaded()

    const renderer = new WebGPURenderer({ canvas: opts.canvas, antialias: true })
    return SilkStudio.boot(opts, renderer)
  }

  private static async boot(
    opts: SilkStudioOptions,
    renderer: WebGPURenderer,
  ): Promise<SilkStudio> {
    let studio: SilkStudio | null = null
    try {
      await renderer.init()
      const device = getWebGPUDevice(renderer)
      if (!device) {
        throw new Error("WebGPU device unavailable")
      }

      const quality = isSoftwareAdapter(device.adapterInfo) ? SOFTWARE_QUALITY : FULL_QUALITY

      renderer.shadowMap.enabled = quality.shadows
      renderer.shadowMap.type = THREE.PCFShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05

      const world = await createWorld({
        device,
        fixedDt: 1 / 240,
        maxSubsteps: quality.maxSubsteps,
        overloadPolicy: "slowdown",
        solverIterations: quality.solverIterations,
        precision: "auto",
        gravity: [0, -GRAVITY, 0],
      })

      studio = new SilkStudio(opts, renderer, world, device, quality)
      studio.applyBackground(studio.settings.background)
      studio.setProp(studio.settings.prop, { rebuildBody: false })
      studio.painter.paint(studio.settings.color, studio.settings.print)
      studio.buildBody(FABRICS[studio.settings.fabric])
      renderer.setAnimationLoop((t) => studio!.frame(t))
      return studio
    } catch (error) {
      try {
        if (studio) studio.dispose()
        else renderer.dispose()
      } catch {
        // The device may already be gone.
      }
      throw error
    }
  }

  // ----- public API -------------------------------------------------------

  getSettings(): Readonly<StudioSettings> {
    return this.settings
  }

  setFabric(id: FabricId): void {
    const def = FABRICS[id]
    const current = this.active
    this.settings.fabric = id
    if (!current) return
    if (current.fabric.kind === def.kind && def.kind === "cloth") {
      const body = current.body as ClothBody
      body.setMaterial(def.cloth ?? {})
      current.fabric = def
      this.applyLook(current)
    } else {
      this.buildBody(def)
    }
  }

  setColor(color: string): void {
    this.settings.color = color
    this.painter.paint(color, this.settings.print)
    if (this.active) this.applyLook(this.active)
  }

  setText(text: string): void {
    this.settings.print = { ...this.settings.print, text }
    this.painter.paint(this.settings.color, this.settings.print)
  }

  setImage(image: ImageBitmap | null): void {
    this.settings.print = { ...this.settings.print, image }
    this.painter.paint(this.settings.color, this.settings.print)
  }

  setProp(id: PropId, opts: { rebuildBody?: boolean } = {}): void {
    this.settings.prop = id
    for (const collider of this.propColliders) this.world.removeCollider(collider)
    this.propColliders = []
    if (this.propGroup) {
      this.scene.remove(this.propGroup)
      this.propGroup.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
    }
    const def = PROPS[id]
    for (const desc of colliderDescriptors(def)) {
      this.propColliders.push(this.world.addCollider(desc))
    }
    this.propGroup = buildPropGroup(def, this.propMaterial)
    this.scene.add(this.propGroup)
    if (opts.rebuildBody !== false) this.reset()
  }

  setBackground(id: BackgroundId): void {
    this.settings.background = id
    this.applyBackground(id)
  }

  setWindEnabled(enabled: boolean): void {
    this.settings.windEnabled = enabled
    if (!enabled) this.active?.body.clearForces()
  }

  setWindStrength(strength: number): void {
    this.settings.windStrength = strength
  }

  setGravityScale(scale: number): void {
    this.settings.gravityScale = scale
    this.world.setGravity([0, -GRAVITY * scale, 0])
  }

  reset(): void {
    this.releaseGrab()
    const active = this.active
    if (!active) return
    active.body.clearForces()
    active.body.reset()
    this.needsSync = true
  }

  /** Captures the next rendered frame as a PNG blob. */
  snapshot(): Promise<Blob | null> {
    return new Promise((resolve) => {
      this.pendingSnapshot = resolve
    })
  }

  /** Pauses/resumes the realtime loop (used by offline capture tooling). */
  setPaused(paused: boolean): void {
    this.paused = paused
    if (!paused) this.prevTime = performance.now()
  }

  /**
   * Advances the simulation by `dt` and renders one frame synchronously with
   * the GPU fully drained — lets scripts capture real-time-accurate footage on
   * machines whose (software) GPU cannot run the sim at interactive rates.
   */
  async renderOfflineFrame(dt: number): Promise<string> {
    const substeps = Math.max(1, Math.round(dt / this.world.fixedDt))
    for (let i = 0; i < substeps; i++) {
      this.applyWind(this.world.simTime)
      // One substep per submission: long command buffers trip GPU watchdogs
      // on the software adapters this path exists for.
      this.world.step(1)
      await this.device.queue.onSubmittedWorkDone()
    }
    this.needsSync = false
    this.active?.binding.update()
    await this.device.queue.onSubmittedWorkDone()
    this.controls.update()
    await this.renderer.renderAsync(this.scene, this.camera)
    return this.canvas.toDataURL("image/png")
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas
  }

  /** Stops the loop exactly once and surfaces a restartable failure. */
  private reportDeviceLost(message: string): void {
    if (this.disposed || this.deviceLostReported) return
    this.deviceLostReported = true
    this.paused = true
    try {
      this.renderer.setAnimationLoop(null)
    } catch {
      // Renderer may already be torn down with the device.
    }
    this.onFatalError(message)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    const safe = (fn: () => void) => {
      try {
        fn()
      } catch {
        // A lost device throws on the next GPU call; shutdown must still finish.
      }
    }
    safe(() => this.renderer.setAnimationLoop(null))
    this.releaseGrab()
    this.canvas.removeEventListener("pointerdown", this.onPointerDown)
    this.canvas.removeEventListener("pointermove", this.onPointerMove)
    window.removeEventListener("pointerup", this.onPointerUp)
    window.removeEventListener("pointercancel", this.onPointerUp)
    this.resizeObserver.disconnect()
    this.offDeviceLost()
    safe(() => this.active?.binding.dispose())
    safe(() => this.active?.mesh.geometry.dispose())
    safe(() => this.active?.material.dispose())
    safe(() => this.painter.dispose())
    safe(() => this.backgroundTexture?.dispose())
    safe(() => this.controls.dispose())
    safe(() => this.world.dispose())
    safe(() => this.renderer.dispose())
  }

  // ----- scene setup ------------------------------------------------------

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight(0xfff2f7, 0x40262f, 0.55)
    this.scene.add(hemi)

    const key = new THREE.DirectionalLight(0xffffff, 2.4)
    key.position.set(1.9, 2.8, 1.7)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.left = -2
    key.shadow.camera.right = 2
    key.shadow.camera.top = 2.5
    key.shadow.camera.bottom = -1
    key.shadow.camera.far = 10
    key.shadow.bias = -0.0005
    key.shadow.radius = 4
    this.scene.add(key)

    const fill = new THREE.DirectionalLight(0xffdcee, 0.7)
    fill.position.set(-2.2, 1.4, 1.2)
    this.scene.add(fill)

    const rim = new THREE.DirectionalLight(0xff8ecb, 1.1)
    rim.position.set(-0.6, 2, -2.4)
    this.scene.add(rim)

    if (!this.quality.environment) return

    // Soft studio "environment" for physical sheen/clearcoat reflections:
    // a tiny equirect gradient with a bright softbox band near the top.
    const env = document.createElement("canvas")
    env.width = 64
    env.height = 32
    const ctx = env.getContext("2d")!
    const grad = ctx.createLinearGradient(0, 0, 0, env.height)
    grad.addColorStop(0, "#fff8f0")
    grad.addColorStop(0.35, "#e8c8d8")
    grad.addColorStop(0.7, "#584048")
    grad.addColorStop(1, "#201418")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, env.width, env.height)
    ctx.fillStyle = "rgba(255,255,255,0.9)"
    ctx.fillRect(10, 4, 18, 6)
    const envTexture = new THREE.CanvasTexture(env)
    envTexture.mapping = THREE.EquirectangularReflectionMapping
    envTexture.colorSpace = THREE.SRGBColorSpace
    this.scene.environment = envTexture
    this.scene.environmentIntensity = 0.45
  }

  private applyBackground(id: BackgroundId): void {
    const def = BACKGROUNDS[id]
    this.backgroundTexture?.dispose()
    this.backgroundTexture = makeBackgroundTexture(def)
    this.scene.background = this.backgroundTexture
    this.scene.fog = new THREE.Fog(def.stops[1], 5, 11)
    ;(this.floor.material as THREE.MeshStandardMaterial).color.set(def.floor)
    this.propMaterial.color.set(def.prop)
  }

  // ----- body lifecycle ---------------------------------------------------

  private buildBody(def: FabricDef): void {
    this.releaseGrab()
    if (this.active) {
      this.active.binding.dispose()
      this.scene.remove(this.active.mesh)
      this.active.mesh.geometry.dispose()
      this.active.material.dispose()
      this.world.removeBody(this.active.body)
      this.active = null
    }

    const material = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide })
    let body: ClothBody | SoftBody
    let geometry: THREE.BufferGeometry
    let mass: number

    if (def.kind === "cloth") {
      const grid = createClothGrid({
        width: CLOTH_SIZE,
        height: CLOTH_SIZE,
        segmentsX: this.quality.clothSegments,
        segmentsY: this.quality.clothSegments,
        center: [0, CLOTH_SPAWN_Y, 0],
        orientation: "xz",
        rotationY: 0.4,
      })
      body = this.world.addCloth({
        positions: grid.positions,
        triangles: grid.triangles,
        material: def.cloth,
        label: `cloth-${def.id}`,
      })
      geometry = createGeometryFromCloth(grid.positions, grid.triangles, grid.uvs)
      mass = (def.cloth?.density ?? 0.2) * CLOTH_SIZE * CLOTH_SIZE
    } else {
      const tet = createTetSphere({
        radius: JELLY_RADIUS,
        resolution: this.quality.jellyResolution,
        center: [0, JELLY_SPAWN_Y, 0],
      })
      body = this.world.addSoftBody({
        positions: tet.positions,
        tetrahedra: tet.tetrahedra,
        material: def.soft,
        label: `soft-${def.id}`,
      })
      geometry = createGeometryFromTetMesh(tet.positions, tet.tetrahedra)
      mass = (def.soft?.density ?? 1000) * (4 / 3) * Math.PI * JELLY_RADIUS ** 3
    }

    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    this.scene.add(mesh)

    const binding = createThreeBinding({ renderer: this.renderer, world: this.world, body, mesh })

    this.active = {
      fabric: def,
      body,
      mesh,
      binding,
      material,
      mass,
      posCache: new Float32Array(body.vertexCount * 3),
    }
    this.applyLook(this.active)
    this.needsSync = true
  }

  private applyLook(active: ActiveBody): void {
    const look = active.fabric.look
    const material = active.material
    const base = new THREE.Color(this.settings.color)
    if (active.fabric.kind === "cloth") {
      material.map = this.painter.texture
      material.color.set("#ffffff")
    } else {
      material.map = null
      material.color.copy(base)
    }
    material.roughness = look.roughness
    material.metalness = look.metalness
    material.sheen = look.sheen
    material.sheenRoughness = look.sheenRoughness
    material.sheenColor.copy(base.clone().lerp(new THREE.Color("#ffffff"), look.sheenLighten))
    material.clearcoat = look.clearcoat
    material.clearcoatRoughness = look.clearcoatRoughness
    material.transmission = look.transmission
    if (look.transmission > 0) {
      material.thickness = JELLY_RADIUS
      material.attenuationColor.copy(base)
      material.attenuationDistance = 0.6
    }
    material.needsUpdate = true
  }

  // ----- interaction ------------------------------------------------------

  private pointerRay(event: PointerEvent): THREE.Raycaster {
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(ndc, this.camera)
    return this.raycaster
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.active || this.activePointerId !== null) return
    const ray = this.pointerRay(event).ray
    const cache = this.active.posCache
    const v = new THREE.Vector3()
    let bestIndex = -1
    let bestPerp = 0.075
    for (let i = 0; i < this.active.body.vertexCount; i++) {
      v.set(cache[i * 3], cache[i * 3 + 1], cache[i * 3 + 2])
      const along = v.clone().sub(ray.origin).dot(ray.direction)
      if (along < 0.05) continue
      const perp = ray.distanceToPoint(v)
      if (perp < bestPerp) {
        bestPerp = perp
        bestIndex = i
      }
    }
    if (bestIndex < 0) return

    event.preventDefault()
    this.canvas.setPointerCapture(event.pointerId)
    this.activePointerId = event.pointerId
    this.controls.enabled = false

    const grabPoint = new THREE.Vector3(
      cache[bestIndex * 3],
      cache[bestIndex * 3 + 1],
      cache[bestIndex * 3 + 2],
    )
    this.dragPlane.setFromNormalAndCoplanarPoint(
      this.camera.getWorldDirection(new THREE.Vector3()).negate(),
      grabPoint,
    )
    this.grabHandle = this.active.body.grab(
      bestIndex,
      [grabPoint.x, grabPoint.y, grabPoint.z],
      this.active.fabric.grabStiffness,
    )
  }

  private onPointerMove = (event: PointerEvent): void => {
    if (this.activePointerId !== event.pointerId || !this.grabHandle) return
    const ray = this.pointerRay(event).ray
    const hit = new THREE.Vector3()
    if (!ray.intersectPlane(this.dragPlane, hit)) return
    hit.y = Math.max(hit.y, 0.015)
    this.grabHandle.setTarget([hit.x, hit.y, hit.z])
  }

  private onPointerUp = (event: PointerEvent): void => {
    if (this.activePointerId !== event.pointerId) return
    this.releaseGrab()
  }

  private releaseGrab(): void {
    this.grabHandle?.release()
    this.grabHandle = null
    this.activePointerId = null
    this.controls.enabled = true
  }

  // ----- frame loop -------------------------------------------------------

  private resize(): void {
    const width = this.container.clientWidth
    const height = this.container.clientHeight
    if (width === 0 || height === 0) return
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.quality.maxPixelRatio))
    this.renderer.setSize(width, height)
    this.needsSync = true
  }

  private applyWind(elapsed: number): void {
    const active = this.active
    if (!active) return
    if (!this.settings.windEnabled) return
    const gust =
      0.55 + 0.3 * Math.sin(elapsed * 1.9) + 0.15 * Math.sin(elapsed * 5.7 + 1.3)
    const maxAccel = active.fabric.kind === "cloth" ? 7 : 2.2
    const strength = this.settings.windStrength * gust * maxAccel * active.mass
    const sway = Math.sin(elapsed * 0.8) * 0.35
    active.body.clearForces()
    active.body.applyForce([strength * (0.92 + sway * 0.1), strength * 0.22, strength * sway])
  }

  private scheduleReadback(now: number): void {
    const active = this.active
    if (!active || this.readPending || now - this.lastReadAt < 80) return
    this.readPending = true
    this.lastReadAt = now
    active.body
      .readPositions(active.posCache)
      .catch(() => {})
      .finally(() => {
        this.readPending = false
      })
  }

  private frame(now: number): void {
    if (this.disposed || this.paused) return
    const dt = Math.min(0.05, (now - this.prevTime) / 1000)
    this.prevTime = now

    // Only submit new physics work when the GPU has drained the previous
    // submission. On desktop GPUs this never skips; on slow or software
    // adapters it prevents an unbounded queue that would get the device lost.
    if (!this.gpuBusy) {
      this.applyWind(this.world.simTime)
      const substeps = this.world.advance(dt)
      if ((substeps > 0 || this.needsSync) && this.active) {
        this.needsSync = false
        this.active.binding.update()
      }
      if (substeps > 0) {
        this.gpuBusy = true
        this.device.queue.onSubmittedWorkDone().then(() => {
          this.gpuBusy = false
        })
      }
    }
    this.controls.update()
    this.renderer.render(this.scene, this.camera)

    if (this.pendingSnapshot) {
      const resolve = this.pendingSnapshot
      this.pendingSnapshot = null
      this.canvas.toBlob((blob) => resolve(blob), "image/png")
    }

    this.scheduleReadback(now)

    this.fpsAccum += dt
    this.fpsFrames += 1
    if (now - this.fpsLastReport > 500 && this.fpsAccum > 0) {
      this.onFps(Math.round(this.fpsFrames / this.fpsAccum))
      this.fpsAccum = 0
      this.fpsFrames = 0
      this.fpsLastReport = now
    }
  }
}
