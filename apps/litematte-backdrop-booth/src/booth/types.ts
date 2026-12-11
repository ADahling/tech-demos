export const PRESET_IDS = [
  "pink-studio",
  "cream-marble",
  "black-luxe",
  "aspen",
  "neon",
  "holiday",
] as const

export type PresetId = (typeof PRESET_IDS)[number]

export const PRESET_LABELS: Record<PresetId, string> = {
  "pink-studio": "Hot-pink studio",
  "cream-marble": "Cream marble",
  "black-luxe": "Black & gold",
  aspen: "Aspen snow",
  neon: "Neon sign",
  holiday: "Holiday",
}

export type BackdropChoice =
  | { kind: "blur" }
  | { kind: "solid"; color: string }
  | { kind: "upload" }
  | { kind: "preset"; id: PresetId }

export const FRAMING_IDS = ["16:9", "1:1", "9:16"] as const

export type Framing = (typeof FRAMING_IDS)[number]

export const FRAMINGS: Record<Framing, { width: number; height: number; label: string; hint: string }> = {
  "16:9": { width: 1280, height: 720, label: "16:9", hint: "YouTube & calls" },
  "1:1": { width: 960, height: 960, label: "1:1", hint: "Feed post" },
  "9:16": { width: 720, height: 1280, label: "9:16", hint: "Reels & Shorts" },
}

export type EngineSettings = {
  backdrop: BackdropChoice
  softness: number
  mirror: boolean
  lowerThird: boolean
  name: string
  detail: string
  framing: Framing
}

export const DEFAULT_SETTINGS: EngineSettings = {
  backdrop: { kind: "preset", id: "pink-studio" },
  softness: 1.5,
  mirror: false,
  lowerThird: true,
  name: "Alicia Dahling",
  detail: "Dahling Digital",
  framing: "16:9",
}

export const LOWER_THIRDS = [
  { id: "alicia", name: "Alicia Dahling", detail: "Dahling Digital" },
  { id: "turbo", name: "Turbo", detail: "@turbo_thefrenchbulldog" },
] as const

export type SourceKind = "sample" | "camera" | "video" | "image"

export type BoothNotice = {
  id: string
  title: string
  body: string
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`)
}

export function fileTag(framing: Framing): string {
  switch (framing) {
    case "16:9":
      return "16x9"
    case "1:1":
      return "1x1"
    case "9:16":
      return "9x16"
    default:
      return assertNever(framing)
  }
}
