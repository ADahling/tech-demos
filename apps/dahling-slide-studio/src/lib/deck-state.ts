import { cloneSlide, createItem, createSlide } from "@/lib/slides"
import type { Aspect, Deck, Layout, Slide, SlideItem } from "@/lib/types"

export type DeckState = {
  deck: Deck
  index: number
}

export type DeckAction =
  | { type: "replace"; deck: Deck }
  | { type: "rename"; name: string }
  | { type: "theme"; themeId: string; accent: string }
  | { type: "accent"; accent: string }
  | { type: "aspect"; aspect: Aspect }
  | { type: "patch-slide"; id: string; patch: Partial<Slide> }
  | { type: "layout"; id: string; layout: Layout }
  | { type: "add"; layout: Layout }
  | { type: "duplicate"; id: string }
  | { type: "delete"; id: string }
  | { type: "move"; id: string; dir: -1 | 1 }
  | { type: "reorder"; from: number; to: number }
  | { type: "go"; dir: -1 | 1 }
  | { type: "jump"; index: number }
  | { type: "add-item"; id: string }
  | { type: "remove-item"; id: string; itemId: string }
  | { type: "patch-item"; id: string; itemId: string; patch: Partial<SlideItem> }

function mapSlides(state: DeckState, mapper: (slides: Slide[]) => Slide[], index = state.index): DeckState {
  const slides = mapper(state.deck.slides)
  return {
    deck: { ...state.deck, slides },
    index: Math.min(Math.max(0, index), Math.max(0, slides.length - 1)),
  }
}

export function deckReducer(state: DeckState, action: DeckAction): DeckState {
  switch (action.type) {
    case "replace":
      return { deck: action.deck, index: 0 }
    case "rename":
      return { ...state, deck: { ...state.deck, name: action.name } }
    case "theme":
      return { ...state, deck: { ...state.deck, themeId: action.themeId, accent: action.accent } }
    case "accent":
      return { ...state, deck: { ...state.deck, accent: action.accent } }
    case "aspect":
      return { ...state, deck: { ...state.deck, aspect: action.aspect } }
    case "patch-slide":
      return mapSlides(state, (slides) =>
        slides.map((slide) => (slide.id === action.id ? { ...slide, ...action.patch, id: slide.id } : slide)),
      )
    case "layout":
      return mapSlides(state, (slides) =>
        slides.map((slide) => (slide.id === action.id ? { ...slide, layout: action.layout } : slide)),
      )
    case "add": {
      const slide = createSlide(action.layout)
      const at = state.index + 1
      return mapSlides(
        state,
        (slides) => [...slides.slice(0, at), slide, ...slides.slice(at)],
        at,
      )
    }
    case "duplicate": {
      const pos = state.deck.slides.findIndex((slide) => slide.id === action.id)
      if (pos < 0) return state
      const copy = cloneSlide(state.deck.slides[pos] as Slide)
      const at = pos + 1
      return mapSlides(
        state,
        (slides) => [...slides.slice(0, at), copy, ...slides.slice(at)],
        at,
      )
    }
    case "delete": {
      if (state.deck.slides.length <= 1) return state
      const pos = state.deck.slides.findIndex((slide) => slide.id === action.id)
      if (pos < 0) return state
      const nextIndex = pos < state.index ? state.index - 1 : Math.min(state.index, state.deck.slides.length - 2)
      return mapSlides(
        state,
        (slides) => slides.filter((slide) => slide.id !== action.id),
        nextIndex,
      )
    }
    case "move": {
      const from = state.deck.slides.findIndex((slide) => slide.id === action.id)
      const to = from + action.dir
      if (from < 0 || to < 0 || to >= state.deck.slides.length) return state
      return deckReducer(state, { type: "reorder", from, to })
    }
    case "reorder": {
      if (action.from === action.to) return state
      if (action.from < 0 || action.to < 0) return state
      if (action.from >= state.deck.slides.length || action.to >= state.deck.slides.length) return state
      const currentId = state.deck.slides[state.index]?.id
      const slides = [...state.deck.slides]
      const [moved] = slides.splice(action.from, 1)
      if (!moved) return state
      slides.splice(action.to, 0, moved)
      const index = Math.max(0, slides.findIndex((slide) => slide.id === currentId))
      return { deck: { ...state.deck, slides }, index }
    }
    case "go": {
      const count = state.deck.slides.length
      const index = (state.index + action.dir + count) % count
      return { ...state, index }
    }
    case "jump": {
      const index = Math.min(Math.max(0, action.index), state.deck.slides.length - 1)
      return { ...state, index }
    }
    case "add-item":
      return mapSlides(state, (slides) =>
        slides.map((slide) =>
          slide.id === action.id ? { ...slide, items: [...slide.items, createItem()] } : slide,
        ),
      )
    case "remove-item":
      return mapSlides(state, (slides) =>
        slides.map((slide) =>
          slide.id === action.id
            ? { ...slide, items: slide.items.filter((item) => item.id !== action.itemId) }
            : slide,
        ),
      )
    case "patch-item":
      return mapSlides(state, (slides) =>
        slides.map((slide) =>
          slide.id === action.id
            ? {
                ...slide,
                items: slide.items.map((item) =>
                  item.id === action.itemId ? { ...item, ...action.patch, id: item.id } : item,
                ),
              }
            : slide,
        ),
      )
    default: {
      const exhaustive: never = action
      return exhaustive
    }
  }
}
