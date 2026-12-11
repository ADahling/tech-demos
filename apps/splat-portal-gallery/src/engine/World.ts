import {
  GaussianSplatRenderer,
  SplatEdit,
  SplatEditRgbaBlendMode,
  SplatEditSdf,
  SplatEditSdfType,
  SplatMesh,
} from "gaussian-splat-lite"
import { Box3, Color, Scene, Vector3 } from "three"
import type { WebGPURenderer } from "three/webgpu"
import type { WorldDef } from "./worlds"

export interface WorldFrame {
  center: Vector3
  /** Bounding-sphere radius of the scan. */
  radius: number
  spawn: Vector3
  look: Vector3
  /** World-space anchor points for the two outgoing portals. */
  portalSpots: [Vector3, Vector3]
  portalRadius: number
}

/**
 * One scanned world: its own Scene, its own splat renderer (each scene needs
 * its own sort state), the loaded SplatMesh, and the two SDF edits the
 * sliders drive.
 */
export class World {
  readonly def: WorldDef
  readonly scene = new Scene()
  readonly splatRenderer: GaussianSplatRenderer
  readonly splat: SplatMesh
  /** Resolves when the splat data is ready to draw. */
  readonly ready: Promise<void>
  frame: WorldFrame | null = null

  private readonly tintEdit: SplatEdit
  private readonly tintSdf: SplatEditSdf
  private readonly hideEdit: SplatEdit
  private readonly hideSdf: SplatEditSdf

  constructor(
    def: WorldDef,
    renderer: WebGPURenderer,
    onProgress: (fraction: number) => void,
  ) {
    this.def = def
    this.scene.background = new Color(def.background)

    this.splatRenderer = new GaussianSplatRenderer({ renderer })
    this.scene.add(this.splatRenderer)

    this.splat = new SplatMesh({
      url: def.url,
      maxSh: def.maxSh,
      onProgress: (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress(event.loaded / event.total)
        }
      },
    })
    if (def.rotation) this.splat.rotation.set(...def.rotation)
    this.scene.add(this.splat)

    // Tint: an "everything" SDF so the slider demos the built-in edit path.
    this.tintSdf = new SplatEditSdf({ type: SplatEditSdfType.ALL })
    this.tintEdit = new SplatEdit({
      rgbaBlendMode: SplatEditRgbaBlendMode.MULTIPLY_RGBA,
    })
    this.tintEdit.add(this.tintSdf)

    // Hide-region: a sphere that erases what falls inside it.
    this.hideSdf = new SplatEditSdf({
      type: SplatEditSdfType.SPHERE,
      opacity: 0,
      radius: 0,
    })
    this.hideEdit = new SplatEdit({
      rgbaBlendMode: SplatEditRgbaBlendMode.MULTIPLY_RGBA,
      softEdge: 0.05,
    })
    this.hideEdit.add(this.hideSdf)

    this.ready = this.splat.initialized.then(() => {
      onProgress(1)
      this.frame = this.computeFrame()
      this.hideSdf.position.copy(this.frame.center)
      this.hideEdit.softEdge = this.frame.radius * 0.04
      this.scene.add(this.tintEdit, this.hideEdit)
    })
  }

  /**
   * Robust bounds of the scan from splat-center quantiles. Real captures
   * often carry a sparse halo of far-away outlier splats that make the raw
   * bounding box many times larger than the subject.
   */
  private robustBounds(): Box3 {
    const total = this.splat.numSplats
    const targetSamples = 60_000
    const stride = Math.max(1, Math.floor(total / targetSamples))
    const xs: number[] = []
    const ys: number[] = []
    const zs: number[] = []
    this.splat.forEachSplat((index, center, _scales, _quat, opacity) => {
      if (index % stride !== 0 || opacity < 0.2) return
      xs.push(center.x)
      ys.push(center.y)
      zs.push(center.z)
    })
    const box = new Box3()
    if (xs.length < 16) {
      this.splat.getBoundingBox(true, box)
      return box
    }
    const q = (values: number[], fraction: number) => {
      const sorted = [...values].sort((a, b) => a - b)
      return sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))]
    }
    const trim = this.def.trim ?? 0.02
    box.min.set(q(xs, trim), q(ys, trim), q(zs, trim))
    box.max.set(q(xs, 1 - trim), q(ys, 1 - trim), q(zs, 1 - trim))
    return box
  }

  /** Frame the scan: camera spawn, portal anchor spots, movement bounds. */
  private computeFrame(): WorldFrame {
    const box = this.robustBounds()
    this.splat.updateMatrixWorld(true)
    box.applyMatrix4(this.splat.matrixWorld)

    const center = box.getCenter(new Vector3())
    const size = box.getSize(new Vector3())
    const radius = Math.max(size.length() / 2, 0.001)

    const spawnDef = this.def.spawn
    const offset = spawnDef
      ? new Vector3(...spawnDef.offset)
      : new Vector3(0.55, 0.18, 0.75)
    const spawn = center
      .clone()
      .addScaledVector(offset.normalize(), radius * (this.def.spawnDistance ?? 0.85))
    const look = spawnDef?.look
      ? center.clone().addScaledVector(new Vector3(...spawnDef.look), radius)
      : center.clone()

    // Portal bubbles float a bit to each side of the spawn-to-center axis,
    // close enough to reach in a short stroll.
    const toCenter = center.clone().sub(spawn).setY(0)
    if (toCenter.lengthSq() < 1e-8) toCenter.set(0, 0, -1)
    toCenter.normalize()
    const side = new Vector3(-toCenter.z, 0, toCenter.x)
    const mid = spawn.clone().addScaledVector(toCenter, radius * 0.45)
    const lift = radius * 0.1
    const spotA = mid
      .clone()
      .addScaledVector(side, radius * 0.38)
      .setY(center.y + lift)
    const spotB = mid
      .clone()
      .addScaledVector(side, -radius * 0.38)
      .setY(center.y + lift)

    return {
      center,
      radius,
      spawn,
      look,
      portalSpots: [spotA, spotB],
      portalRadius: radius * 0.085,
    }
  }

  /** hue: 0 disables, otherwise degrees. */
  setTint(hue: number) {
    if (hue <= 0) {
      this.tintSdf.color = new Color(1, 1, 1)
    } else {
      this.tintSdf.color = new Color().setHSL((hue % 360) / 360, 0.85, 0.72)
    }
  }

  /** fraction: 0..1 of the scene radius hidden around the scene center. */
  setHideRadius(fraction: number) {
    if (!this.frame) return
    this.hideSdf.radius = fraction * this.frame.radius
  }

  resetEdits() {
    this.setTint(0)
    this.setHideRadius(0)
  }

  dispose() {
    this.splat.dispose()
    this.splatRenderer.dispose()
  }
}
