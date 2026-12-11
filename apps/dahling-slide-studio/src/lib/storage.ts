import { themeById } from "@/lib/themes"
import type { Aspect, Deck, Layout, Slide, SlideItem } from "@/lib/types"
import { LAYOUTS } from "@/lib/types"

const KEY = "dahling-slide-studio:v1"

function isLayout(value: unknown): value is Layout {
  return typeof value === "string" && (LAYOUTS as readonly string[]).includes(value)
}

function isAspect(value: unknown): value is Aspect {
  return value === "16:9" || value === "1:1" || value === "4:5"
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function normalizeItem(value: unknown): SlideItem | null {
  if (!value || typeof value !== "object") return null
  const item = value as Partial<SlideItem>
  const title = asString(item.title)
  const detail = asString(item.detail)
  if (!title && !detail) return null
  return { id: asString(item.id) || crypto.randomUUID(), title, detail }
}

function normalizeSlide(value: unknown): Slide | null {
  if (!value || typeof value !== "object") return null
  const slide = value as Partial<Slide>
  if (!isLayout(slide.layout)) return null
  const items = Array.isArray(slide.items)
    ? slide.items.map(normalizeItem).filter((item): item is SlideItem => item !== null)
    : []
  return {
    id: asString(slide.id) || crypto.randomUUID(),
    layout: slide.layout,
    kicker: asString(slide.kicker),
    title: asString(slide.title) || "Untitled",
    subtitle: asString(slide.subtitle),
    body: asString(slide.body),
    stat: asString(slide.stat),
    statLabel: asString(slide.statLabel),
    quote: asString(slide.quote),
    attribution: asString(slide.attribution),
    items,
    leftKicker: asString(slide.leftKicker),
    leftTitle: asString(slide.leftTitle),
    leftBody: asString(slide.leftBody),
    rightKicker: asString(slide.rightKicker),
    rightTitle: asString(slide.rightTitle),
    rightBody: asString(slide.rightBody),
    image: typeof slide.image === "string" ? slide.image : null,
    imageAlt: asString(slide.imageAlt),
  }
}

export function normalizeDeck(value: unknown): Deck | null {
  if (!value || typeof value !== "object") return null
  const deck = value as Partial<Deck>
  if (!Array.isArray(deck.slides)) return null
  const slides = deck.slides.map(normalizeSlide).filter((slide): slide is Slide => slide !== null)
  if (slides.length === 0) return null
  const theme = themeById(asString(deck.themeId))
  const accent = /^#[0-9a-fA-F]{6}$/.test(asString(deck.accent)) ? asString(deck.accent) : theme.accent
  const aspect = isAspect(deck.aspect) ? deck.aspect : "16:9"
  return {
    name: asString(deck.name) || "Untitled deck",
    themeId: theme.id,
    accent,
    aspect,
    slides,
  }
}

export function loadDeck(): Deck | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return normalizeDeck(JSON.parse(raw))
  } catch {
    return null
  }
}

export function saveDeck(deck: Deck): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(deck))
    return true
  } catch {
    return false
  }
}
