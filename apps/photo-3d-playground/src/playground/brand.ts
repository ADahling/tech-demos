export const PINK = "#FF3EA5"
export const CREAM = "#F6E7D4"
export const GOLD = "#E2B657"
export const INK = "#120c10"
export const HANDLE = "@turbo_thefrenchbulldog"

export const GLOW_COLORS = [PINK, CREAM, GOLD] as const
export const PAINT_COLORS = [PINK, GOLD, CREAM] as const

export const MESH_LONG_SIDE = 480
export const DEPTH_RANGE = 1.75
export const DEPTH_EDGE = 0.11
export const DEPTH_FOV = 50

export type FrameId = "vertical" | "square"

export const FRAMES: Record<FrameId, { width: number; height: number; label: string; ratio: number }> = {
  vertical: { width: 720, height: 1280, label: "9:16", ratio: 9 / 16 },
  square: { width: 720, height: 720, label: "1:1", ratio: 1 },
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
