import {
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Vector2,
  type Texture,
} from "three"
import {
  float,
  mix,
  screenUV,
  smoothstep,
  texture as textureNode,
  uniform,
  vec3,
} from "three/tsl"
import { MeshBasicNodeMaterial, type WebGPURenderer } from "three/webgpu"
import { placeholder1x1 } from "./placeholder"

export type TransitionPhase = "idle" | "growing" | "fading"

const GROW_SECONDS = 0.75
const FADE_SECONDS = 0.45

/**
 * Fullscreen overlay for world travel: a glowing circle anchored on the
 * portal grows until the destination view covers the screen, the engine
 * swaps worlds underneath, then the overlay fades out over the (matching)
 * live render.
 */
export class TravelTransition {
  phase: TransitionPhase = "idle"
  /** Set while growing; the engine swaps worlds when this fires. */
  onCovered: (() => void) | null = null
  onFinished: (() => void) | null = null

  private readonly scene = new Scene()
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly mesh: Mesh
  private readonly tex = textureNode(placeholder1x1(new Color(0x000000)))
  private readonly center = uniform(new Vector2(0.5, 0.5))
  private readonly radius = uniform(0)
  private readonly fade = uniform(1)
  private readonly aspect = uniform(new Vector2(1, 1))
  private readonly rim = uniform(new Color(0x88ccff))
  /** Wall-clock start of the current phase, so slow devices finish on time. */
  private phaseStart = 0

  constructor() {
    const d = screenUV.sub(this.center).mul(this.aspect).length()
    const edge = float(0.045)
    // Reversed-edge smoothstep is undefined in WGSL, so build ramps forward.
    const inside = smoothstep(this.radius.sub(edge), this.radius, d).oneMinus()
    const rimBand = smoothstep(this.radius, this.radius.add(edge), d)
      .oneMinus()
      .sub(inside)
      .clamp(0, 1)

    const view = this.tex.sample(screenUV)
    const rimColor = vec3(this.rim.x, this.rim.y, this.rim.z)

    const material = new MeshBasicNodeMaterial()
    material.colorNode = mix(view.rgb, rimColor, rimBand.mul(0.85))
    material.opacityNode = inside.add(rimBand.mul(0.9)).clamp(0, 1).mul(this.fade)
    material.transparent = true
    material.depthTest = false
    material.depthWrite = false

    this.mesh = new Mesh(new PlaneGeometry(2, 2), material)
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
  }

  get active() {
    return this.phase !== "idle"
  }

  start(
    destTexture: Texture,
    screenCenter: Vector2,
    viewportAspect: number,
    rimColor: Color,
  ) {
    this.tex.value = destTexture
    this.center.value.copy(screenCenter)
    this.aspect.value.set(viewportAspect, 1)
    this.rim.value.copy(rimColor)
    this.radius.value = 0
    this.fade.value = 1
    this.phaseStart = performance.now()
    this.phase = "growing"
  }

  /** Keep pointing at the live capture while it refreshes mid-transition. */
  refreshTexture(destTexture: Texture) {
    if (this.phase === "growing") this.tex.value = destTexture
  }

  update() {
    if (this.phase === "idle") return
    const elapsed = (performance.now() - this.phaseStart) / 1000
    if (this.phase === "growing") {
      const t = Math.min(elapsed / GROW_SECONDS, 1)
      const eased = t * t * (3 - 2 * t)
      // Enough to cover any corner from any anchor point.
      this.radius.value = eased * 2.2
      if (t >= 1) {
        this.phase = "fading"
        this.phaseStart = performance.now()
        this.onCovered?.()
        this.onCovered = null
      }
    } else if (this.phase === "fading") {
      const t = Math.min(elapsed / FADE_SECONDS, 1)
      this.fade.value = 1 - t
      if (t >= 1) {
        this.phase = "idle"
        this.onFinished?.()
        this.onFinished = null
      }
    }
  }

  render(renderer: WebGPURenderer) {
    if (this.phase === "idle") return
    const previous = renderer.autoClear
    renderer.autoClear = false
    renderer.render(this.scene, this.camera)
    renderer.autoClear = previous
  }

  dispose() {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as MeshBasicNodeMaterial).dispose()
  }
}
