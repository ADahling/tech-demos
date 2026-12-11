import * as THREE from "three"
import type { ColliderDescriptor } from "nedo-web-sim"

import type { BackgroundId, PropId } from "./types"

/**
 * Each prop is defined once as a list of analytic colliders; the visual meshes
 * are generated from the same numbers so the render always matches the physics.
 */
interface BoxPart {
  type: "box"
  center: [number, number, number]
  halfExtents: [number, number, number]
}

interface SpherePart {
  type: "sphere"
  center: [number, number, number]
  radius: number
}

type PropPart = BoxPart | SpherePart

export interface PropDef {
  id: PropId
  label: string
  parts: PropPart[]
  /** Height of the highest surface, used to spawn the cloth above it. */
  topY: number
}

export const PROPS: Record<PropId, PropDef> = {
  pedestal: {
    id: "pedestal",
    label: "Pedestal",
    parts: [
      { type: "box", center: [0, 0.05, 0], halfExtents: [0.26, 0.05, 0.26] },
      { type: "box", center: [0, 0.36, 0], halfExtents: [0.16, 0.28, 0.16] },
      { type: "box", center: [0, 0.675, 0], halfExtents: [0.22, 0.035, 0.22] },
    ],
    topY: 0.71,
  },
  sphere: {
    id: "sphere",
    label: "Sphere",
    parts: [{ type: "sphere", center: [0, 0.34, 0], radius: 0.34 }],
    topY: 0.68,
  },
  box: {
    id: "box",
    label: "Cube",
    parts: [{ type: "box", center: [0, 0.27, 0], halfExtents: [0.27, 0.27, 0.27] }],
    topY: 0.54,
  },
  stairs: {
    id: "stairs",
    label: "Stairs",
    parts: [
      { type: "box", center: [-0.3, 0.09, 0], halfExtents: [0.15, 0.09, 0.3] },
      { type: "box", center: [0, 0.21, 0], halfExtents: [0.15, 0.21, 0.3] },
      { type: "box", center: [0.3, 0.33, 0], halfExtents: [0.15, 0.33, 0.3] },
    ],
    topY: 0.66,
  },
}

export const PROP_ORDER: PropId[] = ["pedestal", "sphere", "box", "stairs"]

export function colliderDescriptors(def: PropDef): ColliderDescriptor[] {
  return def.parts.map((part): ColliderDescriptor => {
    switch (part.type) {
      case "box":
        return {
          type: "box",
          center: part.center,
          halfExtents: part.halfExtents,
          friction: 0.6,
          label: `prop-${def.id}`,
        }
      case "sphere":
        return {
          type: "sphere",
          center: part.center,
          radius: part.radius,
          friction: 0.5,
          label: `prop-${def.id}`,
        }
      default: {
        const exhaustive: never = part
        throw new Error(`Unknown prop part: ${String(exhaustive)}`)
      }
    }
  })
}

export function buildPropGroup(def: PropDef, material: THREE.Material): THREE.Group {
  const group = new THREE.Group()
  for (const part of def.parts) {
    let mesh: THREE.Mesh
    switch (part.type) {
      case "box":
        mesh = new THREE.Mesh(
          new THREE.BoxGeometry(
            part.halfExtents[0] * 2,
            part.halfExtents[1] * 2,
            part.halfExtents[2] * 2,
          ),
          material,
        )
        break
      case "sphere":
        mesh = new THREE.Mesh(new THREE.SphereGeometry(part.radius, 48, 32), material)
        break
      default: {
        const exhaustive: never = part
        throw new Error(`Unknown prop part: ${String(exhaustive)}`)
      }
    }
    mesh.position.set(...part.center)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

export interface BackgroundDef {
  id: BackgroundId
  label: string
  /** Scene background (solid color or vertical gradient stops, top to bottom). */
  stops: [string, string]
  floor: string
  prop: string
}

export const BACKGROUNDS: Record<BackgroundId, BackgroundDef> = {
  pink: {
    id: "pink",
    label: "Studio pink",
    stops: ["#ff5eb5", "#e52b8f"],
    floor: "#f05ca8",
    prop: "#f8e8ef",
  },
  black: {
    id: "black",
    label: "Black",
    stops: ["#1c1118", "#07050a"],
    floor: "#120b10",
    prop: "#241a21",
  },
  cream: {
    id: "cream",
    label: "Cream",
    stops: ["#faf4e8", "#eadfc8"],
    floor: "#efe6d2",
    prop: "#fbf7ee",
  },
  gradient: {
    id: "gradient",
    label: "Sunset",
    stops: ["#ff3ea5", "#2b0a3d"],
    floor: "#3a1030",
    prop: "#17060f",
  },
}

export const BACKGROUND_ORDER: BackgroundId[] = ["cream", "pink", "black", "gradient"]

export function makeBackgroundTexture(def: BackgroundDef): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 4
  canvas.height = 512
  const ctx = canvas.getContext("2d")!
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
  grad.addColorStop(0, def.stops[0])
  grad.addColorStop(1, def.stops[1])
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
