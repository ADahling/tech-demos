import { ClothPresets, SoftBodyPresets } from "nedo-web-sim"
import type { ClothMaterial, SoftBodyMaterial } from "nedo-web-sim"

import type { FabricId } from "./types"

/** Visual knobs applied to the cloth's MeshPhysicalMaterial. */
export interface FabricLook {
  roughness: number
  metalness: number
  sheen: number
  sheenRoughness: number
  /** How much the sheen color is lightened from the base color (0..1). */
  sheenLighten: number
  clearcoat: number
  clearcoatRoughness: number
  /** Jelly only: physical transmission for a gummy look. */
  transmission: number
}

export interface FabricDef {
  id: FabricId
  label: string
  tagline: string
  kind: "cloth" | "soft"
  cloth?: Partial<ClothMaterial>
  soft?: Partial<SoftBodyMaterial>
  grabStiffness: number
  look: FabricLook
}

const baseLook: FabricLook = {
  roughness: 0.5,
  metalness: 0,
  sheen: 0,
  sheenRoughness: 0.5,
  sheenLighten: 0.5,
  clearcoat: 0,
  clearcoatRoughness: 0.4,
  transmission: 0,
}

export const FABRICS: Record<FabricId, FabricDef> = {
  silk: {
    id: "silk",
    label: "Silk",
    tagline: "Light, fluid, glowing drape",
    kind: "cloth",
    cloth: { ...ClothPresets.silk },
    grabStiffness: 260,
    look: {
      ...baseLook,
      roughness: 0.42,
      sheen: 1,
      sheenRoughness: 0.32,
      sheenLighten: 0.55,
    },
  },
  satin: {
    id: "satin",
    label: "Satin",
    tagline: "Liquid shine, heavier fall",
    kind: "cloth",
    cloth: {
      density: 0.18,
      triKe: 12,
      triKa: 24,
      edgeKe: 0.0005,
      friction: 0.3,
      clothFriction: 0.25,
      dampingRate: 0.25,
    },
    grabStiffness: 300,
    look: {
      ...baseLook,
      roughness: 0.18,
      metalness: 0.05,
      sheen: 1,
      sheenRoughness: 0.15,
      sheenLighten: 0.75,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    },
  },
  denim: {
    id: "denim",
    label: "Denim",
    tagline: "Stiff, matte, structured",
    kind: "cloth",
    cloth: { ...ClothPresets.denim },
    grabStiffness: 500,
    look: {
      ...baseLook,
      roughness: 0.92,
      sheen: 0.25,
      sheenRoughness: 0.8,
      sheenLighten: 0.25,
    },
  },
  velvet: {
    id: "velvet",
    label: "Velvet",
    tagline: "Plush, deep, soft-edged",
    kind: "cloth",
    cloth: {
      density: 0.32,
      triKe: 16,
      triKa: 32,
      edgeKe: 0.002,
      friction: 0.8,
      clothFriction: 0.85,
      dampingRate: 0.5,
    },
    grabStiffness: 420,
    look: {
      ...baseLook,
      roughness: 0.72,
      sheen: 1,
      sheenRoughness: 0.55,
      sheenLighten: 0.9,
    },
  },
  jelly: {
    id: "jelly",
    label: "Jelly",
    tagline: "Wobbly soft-body gummy",
    kind: "soft",
    soft: { ...SoftBodyPresets.jelly, dampingRate: 0.3 },
    grabStiffness: 900,
    look: {
      ...baseLook,
      roughness: 0.08,
      sheen: 0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1,
      transmission: 0.45,
    },
  },
}

export const FABRIC_ORDER: FabricId[] = ["silk", "satin", "denim", "velvet", "jelly"]
