export const LAYOUTS = ["title", "stat", "quote", "image-text", "comparison", "list"] as const
export type Layout = (typeof LAYOUTS)[number]

export const ASPECTS = ["16:9", "1:1", "4:5"] as const
export type Aspect = (typeof ASPECTS)[number]

export type SlideItem = {
  id: string
  title: string
  detail: string
}

export type Slide = {
  id: string
  layout: Layout
  kicker: string
  title: string
  subtitle: string
  body: string
  stat: string
  statLabel: string
  quote: string
  attribution: string
  items: SlideItem[]
  leftKicker: string
  leftTitle: string
  leftBody: string
  rightKicker: string
  rightTitle: string
  rightBody: string
  image: string | null
  imageAlt: string
}

export type Deck = {
  name: string
  themeId: string
  accent: string
  aspect: Aspect
  slides: Slide[]
}

export const LAYOUT_META: Record<Layout, { label: string; hint: string }> = {
  title: { label: "Title", hint: "Opener or closer" },
  stat: { label: "Big number", hint: "One figure, one line" },
  quote: { label: "Quote", hint: "A line worth reading aloud" },
  "image-text": { label: "Photo & words", hint: "A picture with a point" },
  comparison: { label: "Comparison", hint: "This versus that" },
  list: { label: "List", hint: "A few short points" },
}

export function stageSize(aspect: Aspect): { w: number; h: number } {
  switch (aspect) {
    case "16:9":
      return { w: 1920, h: 1080 }
    case "1:1":
      return { w: 1080, h: 1080 }
    case "4:5":
      return { w: 1080, h: 1350 }
    default: {
      const exhaustive: never = aspect
      return exhaustive
    }
  }
}

export function uid(): string {
  return crypto.randomUUID()
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return slug || "deck"
}
