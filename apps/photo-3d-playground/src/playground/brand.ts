export const PINK = "#FF3EA5"
export const CREAM = "#F6E7D4"
export const GOLD = "#E2B657"
export const INK = "#120c10"
export const HANDLE = "@turbo_thefrenchbulldog"

export const GLOW_COLORS = [PINK, CREAM, GOLD] as const
export const PAINT_COLORS = [PINK, GOLD, CREAM] as const

/** Segments on the long side of the displacement mesh. */
export const MESH_LONG_SIDE = 768
/** Still dense, and lighter on a software GPU or a phone-width stage. */
export const MESH_LONG_SIDE_COMPACT = 512
export const DEPTH_RANGE = 1.18
export const DEPTH_EDGE = 0.11
export const DEPTH_FOV = 50

export function meshLongSide(software: boolean, viewportWidth: number): number {
  if (software || viewportWidth < 720) return MESH_LONG_SIDE_COMPACT
  return MESH_LONG_SIDE
}

export type FrameId = "vertical" | "square"

export const FRAMES: Record<FrameId, { width: number; height: number; label: string; ratio: number }> = {
  vertical: { width: 1080, height: 1920, label: "9:16", ratio: 9 / 16 },
  square: { width: 1080, height: 1080, label: "1:1", ratio: 1 },
}

export function frameRatio(id: FrameId): number {
  switch (id) {
    case "vertical":
      return FRAMES.vertical.ratio
    case "square":
      return FRAMES.square.ratio
    default: {
      const never: never = id
      return never
    }
  }
}
