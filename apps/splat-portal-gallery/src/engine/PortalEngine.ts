import { Color, PerspectiveCamera, Raycaster, Vector2 } from "three"
import type { WebGPURenderer } from "three/webgpu"
import { createRenderer, UnsupportedError } from "./createRenderer"
import { FlyControls } from "./FlyControls"
import { PortalSystem, type PortalBubble } from "./PortalSystem"
import { TravelTransition } from "./TravelTransition"
import type { EngineEvents, EngineSettings } from "./types"
import { World } from "./World"
import { destinationsOf, WORLD_ORDER, WORLDS, type WorldId } from "./worlds"

/** Orchestrates renderer, worlds, controls, portals, and travel. */
export class PortalEngine {
  static async create(
    canvas: HTMLCanvasElement,
    events: EngineEvents,
  ): Promise<PortalEngine> {
    const params = new URLSearchParams(location.search)
    const { renderer, backend } = await createRenderer(
      canvas,
      params.get("backend") === "webgl",
    )
    events.onBackend(backend)
    const requested = params.get("world")
    const home = WORLD_ORDER.includes(requested as WorldId)
      ? (requested as WorldId)
      : WORLD_ORDER[0]
    return new PortalEngine(renderer, canvas, events, home)
  }

  readonly renderer: WebGPURenderer
  private readonly canvas: HTMLCanvasElement
  private readonly events: EngineEvents
  private readonly camera = new PerspectiveCamera(70, 1, 0.05, 2000)
  private readonly worlds = new Map<WorldId, World>()
  private readonly portals: PortalSystem
  private readonly transition = new TravelTransition()
  private readonly controls: FlyControls
  private readonly raycaster = new Raycaster()
  private currentId: WorldId = WORLD_ORDER[0]
  private travelDest: WorldId | null = null
  private traveling = false
  private settings: EngineSettings = { tintHue: 0, hideRadius: 0 }
  private elapsed = 0
  private lastTime: number | null = null
  private fpsAccum = 0
  private fpsFrames = 0
  private disposed = false
  private readonly disposers: (() => void)[] = []

  private constructor(
    renderer: WebGPURenderer,
    canvas: HTMLCanvasElement,
    events: EngineEvents,
    home: WorldId,
  ) {
    this.currentId = home
    this.renderer = renderer
    this.canvas = canvas
    this.events = events
    this.portals = new PortalSystem(this.worlds)
    this.controls = new FlyControls(this.camera, canvas)
    this.controls.onFirstInput = () => events.onTraveling(this.traveling)

    const onResize = () => this.resize()
    window.addEventListener("resize", onResize)
    this.disposers.push(() => window.removeEventListener("resize", onResize))
    this.resize()

    const onClick = (event: PointerEvent) => this.handleTap(event)
    canvas.addEventListener("pointerup", onClick)
    this.disposers.push(() => canvas.removeEventListener("pointerup", onClick))

    // Handy for debugging and automated smoke tests.
    ;(window as unknown as { __spg?: PortalEngine }).__spg = this

    this.start().catch((error) => {
      console.error(error)
      events.onFatal(
        error instanceof UnsupportedError
          ? error.message
          : "Something went wrong while loading the worlds. Try reloading.",
      )
    })
  }

  get currentWorld(): World | undefined {
    return this.worlds.get(this.currentId)
  }

  private async start() {
    // Load the home world first so the first paint arrives fast, then warm
    // the two portal destinations in the background.
    const homeId = this.currentId
    const home = this.openWorld(homeId)
    await home.ready
    if (this.disposed) return

    // Open the destinations before entering, so their bubbles exist right
    // away (they shimmer until each download finishes).
    const rest = WORLD_ORDER.filter((id) => id !== homeId)
    for (const id of rest) {
      const world = this.openWorld(id)
      world.ready.catch((error) => {
        console.warn(`world ${id} failed to load`, error)
        this.events.onLoad({
          worldId: id,
          progress: 0,
          done: false,
          error: "failed to load",
        })
      })
    }

    this.enterWorld(homeId, true)
    this.renderer.setAnimationLoop((time) => this.tick(time))
  }

  private openWorld(id: WorldId): World {
    let world = this.worlds.get(id)
    if (world) return world
    world = new World(WORLDS[id], this.renderer, (fraction) => {
      this.events.onLoad({
        worldId: id,
        progress: fraction,
        done: fraction >= 1,
      })
    })
    world.ready
      .then(() =>
        this.events.onLoad({ worldId: id, progress: 1, done: true }),
      )
      .catch(() => {})
    this.worlds.set(id, world)
    return world
  }

  private enterWorld(id: WorldId, teleport: boolean) {
    const world = this.worlds.get(id)
    if (!world?.frame) return
    this.currentId = id
    const { frame } = world

    if (teleport) {
      this.camera.position.copy(frame.spawn)
      this.camera.lookAt(frame.look)
    } else {
      // Keep the viewer's orientation: the capture camera used the same one,
      // so the handoff frame matches what the bubble showed.
      this.camera.position.copy(frame.spawn)
    }
    this.camera.near = Math.max(frame.radius * 0.002, 0.005)
    this.camera.far = frame.radius * 60
    this.camera.updateProjectionMatrix()
    this.controls.speed = frame.radius * 0.55
    this.controls.halt()

    this.applySettings()
    this.portals.populate(world, destinationsOf(id), world.scene)
    this.events.onWorldChange(id)
  }

  private handleTap(event: PointerEvent) {
    if (this.traveling || !this.currentWorld?.frame) return
    const rect = this.canvas.getBoundingClientRect()
    const ndc = new Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(ndc, this.camera)
    const spheres = this.portals.bubbles.map((b) => b.sphere)
    const hits = this.raycaster.intersectObjects(spheres, false)
    if (hits.length === 0) return
    const bubble = this.portals.bubbles.find((b) => b.sphere === hits[0].object)
    if (bubble?.open) this.travel(bubble)
  }

  private travel(bubble: PortalBubble) {
    if (this.traveling) return
    const destTexture = this.portals.textureOf(bubble.destination)
    const destWorld = this.worlds.get(bubble.destination)
    if (!destTexture || !destWorld?.frame) return

    this.traveling = true
    this.travelDest = bubble.destination
    this.events.onTraveling(true)
    this.controls.enabled = false

    // Project the bubble center to screen space for the growing circle.
    // screenUV has a top-left origin (WebGPU convention), hence the y flip.
    const projected = bubble.group.position.clone().project(this.camera)
    const screenCenter = new Vector2(
      projected.x * 0.5 + 0.5,
      0.5 - projected.y * 0.5,
    )
    const aspect = this.camera.aspect

    this.transition.start(
      destTexture,
      screenCenter,
      aspect,
      new Color(destWorld.def.portalColor),
    )
    this.transition.onCovered = () => {
      this.enterWorld(bubble.destination, false)
    }
    this.transition.onFinished = () => {
      this.traveling = false
      this.travelDest = null
      this.controls.enabled = true
      this.events.onTraveling(false)
    }
  }

  private tick(timeMs: number) {
    if (this.disposed) return
    const dt =
      this.lastTime === null ? 1 / 60 : Math.min((timeMs - this.lastTime) / 1000, 0.1)
    this.lastTime = timeMs
    this.elapsed += dt

    const world = this.currentWorld
    if (!world?.frame) return

    this.controls.update(dt, world.frame.center, world.frame.radius)
    this.transition.update()

    if (!this.traveling) {
      const hit = this.portals.hitByProximity(this.camera.position)
      if (hit) this.travel(hit)
    }

    this.portals.update(this.camera, this.elapsed, this.traveling)
    if (this.travelDest && this.transition.phase === "growing") {
      const tex = this.portals.textureOf(this.travelDest)
      if (tex) this.transition.refreshTexture(tex)
    }

    this.renderer.render(world.scene, this.camera)
    this.transition.render(this.renderer)

    this.fpsAccum += dt
    this.fpsFrames += 1
    if (this.fpsAccum >= 0.5) {
      this.events.onFps(Math.round(this.fpsFrames / this.fpsAccum))
      this.fpsAccum = 0
      this.fpsFrames = 0
    }
  }

  private resize() {
    const width = this.canvas.clientWidth || window.innerWidth
    const height = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.portals.setViewport(width, height)
  }

  setJoystick(x: number, y: number) {
    this.controls.joystick.set(x, y)
  }

  applyUserSettings(settings: EngineSettings) {
    this.settings = settings
    this.applySettings()
  }

  private applySettings() {
    const world = this.currentWorld
    if (!world) return
    world.setTint(this.settings.tintHue)
    world.setHideRadius(this.settings.hideRadius)
  }

  reset() {
    const world = this.currentWorld
    if (!world?.frame) return
    this.settings = { tintHue: 0, hideRadius: 0 }
    for (const w of this.worlds.values()) w.resetEdits()
    this.camera.position.copy(world.frame.spawn)
    this.camera.lookAt(world.frame.look)
    this.controls.halt()
  }

  dispose() {
    this.disposed = true
    this.renderer.setAnimationLoop(null)
    for (const dispose of this.disposers) dispose()
    this.controls.dispose()
    this.portals.dispose()
    this.transition.dispose()
    for (const world of this.worlds.values()) world.dispose()
    this.worlds.clear()
    this.renderer.dispose()
  }
}
