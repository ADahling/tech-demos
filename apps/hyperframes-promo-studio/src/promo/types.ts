export const DURATION_SECONDS = 8
export const STILL_TIME = 3.2
export const COMPOSITION_ID = "promo"
export const DEFAULT_HEADLINE = "Dahling Digital"
export const DEFAULT_TAGLINE = "Pretty on purpose."
export const TURBO_HANDLE = "@turbo_thefrenchbulldog"

export const STYLES = [
  {
    id: "luxe",
    label: "Luxe",
    hint: "Gold and cream, slow reveals",
  },
  {
    id: "playful",
    label: "Playful",
    hint: "Hot pink, bounce, and confetti",
  },
  {
    id: "bold",
    label: "Bold",
    hint: "Black and white, hard cuts",
  },
] as const

export const FORMATS = [
  {
    id: "story",
    label: "Story",
    hint: "9:16",
    width: 1080,
    height: 1920,
  },
  {
    id: "square",
    label: "Square",
    hint: "1:1",
    width: 1080,
    height: 1080,
  },
  {
    id: "wide",
    label: "YouTube",
    hint: "16:9",
    width: 1920,
    height: 1080,
  },
] as const

export type StyleId = (typeof STYLES)[number]["id"]
export type FormatId = (typeof FORMATS)[number]["id"]

export type CompositionAssets = {
  runtimeUrl: string
  gsapUrl: string
  playfairUrl: string
  playfairItalicUrl: string
  geistUrl: string
  badgeUrl: string
}

export type PromoDraft = {
  headline: string
  tagline: string
  photoUrl: string
  style: StyleId
  format: FormatId
  watermark: boolean
}

export function styleById(id: StyleId) {
  switch (id) {
    case "luxe":
    case "playful":
    case "bold": {
      const style = STYLES.find((item) => item.id === id)
      if (!style) throw new Error(`Missing style ${id}`)
      return style
    }
    default: {
      const neverStyle: never = id
      return assertNever(neverStyle)
    }
  }
}

export function formatById(id: FormatId) {
  switch (id) {
    case "story":
    case "square":
    case "wide": {
      const format = FORMATS.find((item) => item.id === id)
      if (!format) throw new Error(`Missing format ${id}`)
      return format
    }
    default: {
      const neverFormat: never = id
      return assertNever(neverFormat)
    }
  }
}

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`)
}
