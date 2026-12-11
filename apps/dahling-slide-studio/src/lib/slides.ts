import type { Layout, Slide, SlideItem } from "@/lib/types"
import { uid } from "@/lib/types"

export function createItem(title = "New point", detail = ""): SlideItem {
  return { id: uid(), title, detail }
}

export function createSlide(layout: Layout, partial?: Partial<Slide>): Slide {
  const base: Slide = {
    id: uid(),
    layout,
    kicker: "",
    title: layout === "title" ? "A new slide" : "",
    subtitle: "",
    body: "",
    stat: layout === "stat" ? "01" : "",
    statLabel: layout === "stat" ? "Say what the number means" : "",
    quote: layout === "quote" ? "A sentence you would actually say out loud." : "",
    attribution: layout === "quote" ? "Name, role" : "",
    items:
      layout === "list"
        ? [createItem("First point", "One line of detail."), createItem("Second point", "Keep it short."), createItem("Third point", "")]
        : [],
    leftKicker: layout === "comparison" ? "Before" : "",
    leftTitle: layout === "comparison" ? "The old way" : "",
    leftBody: layout === "comparison" ? "What it costs them now." : "",
    rightKicker: layout === "comparison" ? "After" : "",
    rightTitle: layout === "comparison" ? "The Dahling way" : "",
    rightBody: layout === "comparison" ? "What changes." : "",
    image: null,
    imageAlt: "",
  }
  return {
    ...base,
    ...partial,
    id: partial?.id || base.id,
    layout,
    items: partial?.items ?? base.items,
  }
}

export function cloneSlide(slide: Slide): Slide {
  return {
    ...slide,
    id: uid(),
    items: slide.items.map((item) => ({ ...item, id: uid() })),
  }
}
