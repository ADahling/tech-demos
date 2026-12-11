import type { WorldId } from "./worlds"

export type Backend = "webgpu" | "webgl2"

export interface LoadState {
  worldId: WorldId
  /** 0..1 download progress; indeterminate downloads creep instead. */
  progress: number
  done: boolean
  error?: string
}

/** Callbacks the engine uses to talk to the React HUD. */
export interface EngineEvents {
  onBackend: (backend: Backend) => void
  onLoad: (state: LoadState) => void
  onWorldChange: (worldId: WorldId) => void
  onFps: (fps: number) => void
  onTraveling: (traveling: boolean) => void
  onFatal: (message: string) => void
}

export interface EngineSettings {
  /** 0 disables the tint; 1..360 is a hue in degrees. */
  tintHue: number
  /** 0..1 fraction of the scene radius hidden by the SDF sphere. */
  hideRadius: number
}
