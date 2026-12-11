export type FabricId = "silk" | "satin" | "denim" | "velvet" | "jelly"

export type PropId = "pedestal" | "sphere" | "box" | "stairs"

export type BackgroundId = "pink" | "black" | "cream" | "gradient"

export type FrameId = "wide" | "square" | "vertical"

export interface PrintSettings {
  text: string
  /** Decoded local image, drawn onto the cloth. Never leaves the browser. */
  image: ImageBitmap | null
}

export interface StudioSettings {
  fabric: FabricId
  /** Cloth base color as #rrggbb. */
  color: string
  prop: PropId
  background: BackgroundId
  windEnabled: boolean
  /** Wind strength in 0..1. */
  windStrength: number
  /** Gravity multiplier in 0..2 (1 = Earth). */
  gravityScale: number
  print: PrintSettings
}

export const DEFAULT_SETTINGS: StudioSettings = {
  fabric: "silk",
  color: "#ff3ea5",
  prop: "pedestal",
  background: "cream",
  windEnabled: false,
  windStrength: 0.45,
  gravityScale: 1,
  print: { text: "Dahling", image: null },
}

export const FRAME_ASPECTS: Record<FrameId, number> = {
  wide: 16 / 9,
  square: 1,
  vertical: 9 / 16,
}
