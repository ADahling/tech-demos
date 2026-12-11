import { SplatCapture } from "gaussian-splat-lite"
import {
  AdditiveBlending,
  BackSide,
  Color,
  DataTexture,
  Group,
  Mesh,
  PerspectiveCamera,
  RGBAFormat,
  SphereGeometry,
  SRGBColorSpace,
  UnsignedByteType,
  Vector3,
  type Object3D,
  type Texture,
} from "three"
import {
  abs,
  dot,
  float,
  mix,
  normalView,
  positionViewDirection,
  screenUV,
  sin,
  texture as textureNode,
  time,
  uniform,
  vec3,
} from "three/tsl"
import { MeshBasicNodeMaterial } from "three/webgpu"
import type { World } from "./World"
import type { WorldId } from "./worlds"

const CAPTURE_INTERVAL_MS = 90

// Wrapper so field annotations get the fully-typed node (annotating with
// ReturnType of the overloaded `texture` export degrades to TextureNode<unknown>).
function sceneTextureNode(tex: Texture) {
  return textureNode(tex)
}
type SceneTextureNode = ReturnType<typeof sceneTextureNode>

function placeholderTexture(hex: number): DataTexture {
  const color = new Color(hex)
  const data = new Uint8Array([
    Math.round(color.r * 90),
    Math.round(color.g * 90),
    Math.round(color.b * 90),
    255,
  ])
  const tex = new DataTexture(data, 1, 1, RGBAFormat, UnsignedByteType)
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** One glowing bubble that shows (and leads to) another world. */
export class PortalBubble {
  readonly group = new Group()
  readonly sphere: Mesh
  readonly destination: WorldId
  readonly basePosition: Vector3
  readonly radius: number
  /** 0 = shimmering shell (still loading), 1 = open window. */
  private readonly openUniform = uniform(0)
  private readonly sceneTexture: SceneTextureNode
  open = false

  constructor(destination: WorldId, position: Vector3, radius: number, rim: number) {
    this.destination = destination
    this.basePosition = position.clone()
    this.radius = radius

    const rimColor = new Color(rim)
    this.sceneTexture = sceneTextureNode(placeholderTexture(rim))

    const facing = abs(dot(normalView, positionViewDirection))
    const fresnel = facing.oneMinus().clamp(0, 1).pow(2.5)

    // The destination view, sampled in screen space with a watery wobble so
    // the bubble reads as a lens into the other world.
    const wobble = sin(time.mul(1.7).add(normalView.x.mul(9))).mul(0.006)
    const window = this.sceneTexture.sample(
      screenUV.add(normalView.xy.mul(0.045)).add(wobble),
    )

    // Soap-film shimmer for bubbles whose world is still downloading.
    const film = vec3(
      sin(fresnel.mul(14).add(time.mul(1.3))),
      sin(fresnel.mul(14).add(time.mul(1.3)).add(2.1)),
      sin(fresnel.mul(14).add(time.mul(1.3)).add(4.2)),
    )
      .mul(0.5)
      .add(0.5)
      .mul(vec3(rimColor.r, rimColor.g, rimColor.b))
      .mul(0.55)

    const interior = mix(film, window.rgb, this.openUniform)
    const rimGlow = vec3(rimColor.r, rimColor.g, rimColor.b).mul(
      fresnel.mul(mix(float(0.9), float(0.65), this.openUniform)),
    )

    const material = new MeshBasicNodeMaterial()
    material.colorNode = interior.add(rimGlow)

    this.sphere = new Mesh(new SphereGeometry(radius, 48, 32), material)
    this.group.add(this.sphere)

    // Soft additive halo so the bubble glows against dark scans.
    const haloMaterial = new MeshBasicNodeMaterial()
    haloMaterial.colorNode = vec3(rimColor.r, rimColor.g, rimColor.b).mul(
      facing.oneMinus().clamp(0, 1).pow(3.5).mul(0.8),
    )
    haloMaterial.transparent = true
    haloMaterial.blending = AdditiveBlending
    haloMaterial.side = BackSide
    haloMaterial.depthWrite = false
    const halo = new Mesh(new SphereGeometry(radius * 1.18, 48, 32), haloMaterial)
    this.group.add(halo)

    this.group.position.copy(position)
  }

  setOpen(open: boolean) {
    this.open = open
    this.openUniform.value = open ? 1 : 0
  }

  setTexture(tex: Texture) {
    this.sceneTexture.value = tex
  }

  animate(elapsed: number, phase: number) {
    this.group.position.y =
      this.basePosition.y + Math.sin(elapsed * 0.9 + phase) * this.radius * 0.18
    const pulse = 1 + Math.sin(elapsed * 1.6 + phase * 2) * 0.03
    this.group.scale.setScalar(pulse)
  }

  dispose() {
    this.group.removeFromParent()
    for (const mesh of [...this.group.children]) {
      if (mesh instanceof Mesh) {
        mesh.geometry.dispose()
        ;(mesh.material as MeshBasicNodeMaterial).dispose()
      }
    }
  }
}

/**
 * Owns the offscreen captures of destination worlds and the bubbles of the
 * current world. One SplatCapture per destination world, reused across
 * world swaps.
 */
export class PortalSystem {
  readonly bubbles: PortalBubble[] = []
  private readonly captures = new Map<WorldId, SplatCapture>()
  private readonly captureCams = new Map<WorldId, PerspectiveCamera>()
  private readonly worlds: Map<WorldId, World>
  private lastCapture = 0
  private capturing = new Set<WorldId>()
  private captureSize: { width: number; height: number } = {
    width: 768,
    height: 512,
  }

  constructor(worlds: Map<WorldId, World>) {
    this.worlds = worlds
  }

  setViewport(width: number, height: number) {
    const scale = Math.min(1, 1024 / Math.max(width, 1))
    this.captureSize = {
      width: Math.max(2, Math.round((width * scale) / 2) * 2),
      height: Math.max(2, Math.round((height * scale) / 2) * 2),
    }
    // Existing captures keep their size; they are recreated lazily.
    for (const [id, capture] of this.captures) {
      capture.dispose()
      this.captures.delete(id)
    }
  }

  /** Rebuild bubbles for a newly shown world. */
  populate(world: World, destinations: WorldId[], parent: Object3D) {
    for (const bubble of this.bubbles) bubble.dispose()
    this.bubbles.length = 0
    const frame = world.frame
    if (!frame) return
    destinations.forEach((destination, index) => {
      const destWorld = this.worlds.get(destination)
      if (!destWorld) return
      const bubble = new PortalBubble(
        destination,
        frame.portalSpots[index],
        frame.portalRadius,
        destWorld.def.portalColor,
      )
      parent.add(bubble.group)
      this.bubbles.push(bubble)
      destWorld.ready.then(() => bubble.setOpen(true)).catch(() => {})
    })
  }

  private captureFor(id: WorldId): SplatCapture {
    let capture = this.captures.get(id)
    if (!capture) {
      const world = this.worlds.get(id)
      if (!world) throw new Error(`unknown world ${id}`)
      capture = new SplatCapture({
        splatRenderer: world.splatRenderer,
        target: { ...this.captureSize },
      })
      this.captures.set(id, capture)
    }
    return capture
  }

  private cameraFor(id: WorldId): PerspectiveCamera {
    let cam = this.captureCams.get(id)
    if (!cam) {
      cam = new PerspectiveCamera(70, 1, 0.02, 2000)
      this.captureCams.set(id, cam)
    }
    return cam
  }

  /**
   * Renders destination worlds into their capture targets. The capture camera
   * sits at the destination spawn and copies the viewer's orientation, so the
   * moment you pass through, the arrival view matches what the bubble showed.
   */
  update(viewer: PerspectiveCamera, elapsed: number, eager: boolean) {
    for (const [index, bubble] of this.bubbles.entries()) {
      bubble.animate(elapsed, index * 2.3)
    }

    const now = performance.now()
    if (!eager && now - this.lastCapture < CAPTURE_INTERVAL_MS) return
    this.lastCapture = now

    for (const bubble of this.bubbles) {
      if (!bubble.open) continue
      const id = bubble.destination
      if (this.capturing.has(id)) continue
      const world = this.worlds.get(id)
      if (!world?.frame) continue

      const cam = this.cameraFor(id)
      cam.aspect = viewer.aspect
      cam.fov = viewer.fov
      cam.near = Math.max(world.frame.radius * 0.002, 0.005)
      cam.far = world.frame.radius * 60
      cam.position.copy(world.frame.spawn)
      cam.quaternion.copy(viewer.quaternion)
      cam.updateProjectionMatrix()

      const capture = this.captureFor(id)
      this.capturing.add(id)
      capture
        .renderTarget({ scene: world.scene, camera: cam })
        .then((target) => {
          bubble.setTexture(target.texture)
        })
        .catch((error) => console.warn("portal capture failed", error))
        .finally(() => this.capturing.delete(id))
    }
  }

  /** Latest capture texture of a world, if one exists (for the transition). */
  textureOf(id: WorldId) {
    return this.captures.get(id)?.target?.texture ?? null
  }

  /** The bubble hit by the segment the camera moved through, if any. */
  hitByProximity(position: Vector3): PortalBubble | null {
    for (const bubble of this.bubbles) {
      if (!bubble.open) continue
      const distance = position.distanceTo(bubble.group.position)
      if (distance < bubble.radius * 1.1) return bubble
    }
    return null
  }

  dispose() {
    for (const bubble of this.bubbles) bubble.dispose()
    this.bubbles.length = 0
    for (const capture of this.captures.values()) capture.dispose()
    this.captures.clear()
  }
}
