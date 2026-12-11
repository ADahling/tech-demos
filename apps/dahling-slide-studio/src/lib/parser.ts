import { createSlide } from "@/lib/slides"
import type { Layout, Slide, SlideItem } from "@/lib/types"
import { uid } from "@/lib/types"

export type ParseResult =
  | { ok: true; name?: string; slides: Slide[] }
  | { ok: false; error: string }

export const SAMPLE_OUTLINE = `# Office hours offer

## The offer
KICKER Dahling Digital
A working session for the website you keep putting off.

## What we fix
- The headline / Say the offer in one breath.
- The proof / Three lines a stranger believes.
- The booking / One button, one outcome.

## The number
STAT 90
minutes, then you leave with a homepage outline

## What clients tell me
> I finally know what the page is for.
> — Sample, Dahling Digital Daily

## Before and after
LEFT A contact form
Hope, buried under the fold.
RIGHT A booked call
The only next step on the page.

## The visual
IMAGE
Drop in a photo of the work, not a stock skyline.
`

export function parseOutline(source: string): ParseResult {
  const text = source.replace(/\r\n/g, "\n").trim()
  if (!text) return { ok: false, error: "Paste a few lines first." }

  let name: string | undefined
  const body: string[] = []
  for (const line of text.split("\n")) {
    if (name === undefined && /^#\s+/.test(line) && !/^##\s+/.test(line)) {
      name = line.replace(/^#\s+/, "").trim()
      continue
    }
    body.push(line)
  }

  const chunks = splitChunks(body)
  if (chunks.length === 0) {
    return { ok: false, error: "Add a slide with a heading, like ## The offer." }
  }

  return { ok: true, name, slides: chunks.map((chunk) => chunkToSlide(chunk)) }
}

function splitChunks(lines: string[]): string[][] {
  const chunks: string[][] = []
  let current: string[] = []
  const push = () => {
    if (current.some((line) => line.trim())) chunks.push(current)
    current = []
  }
  for (const line of lines) {
    if (/^---\s*$/.test(line.trim())) {
      push()
      continue
    }
    if (/^##\s+/.test(line) && current.some((item) => item.trim())) push()
    current.push(line)
  }
  push()
  return chunks
}

function joinLine(current: string, next: string): string {
  return current ? `${current} ${next}` : next
}

function splitBullet(text: string): { title: string; detail: string } {
  const parts = text.split(/\s+[/|—–]\s+/)
  const title = parts[0]?.trim() ?? text
  const detail = parts.slice(1).join(" — ").trim()
  return { title, detail }
}

function chunkToSlide(lines: string[]): Slide {
  let title = ""
  let kicker = ""
  let subtitle = ""
  const bodyLines: string[] = []
  const items: SlideItem[] = []
  let stat = ""
  let statLabel = ""
  let quote = ""
  let attribution = ""
  let leftKicker = ""
  let leftTitle = ""
  let leftBody = ""
  let rightKicker = ""
  let rightTitle = ""
  let rightBody = ""
  let side: "none" | "left" | "right" = "none"
  let image = false
  let expectStatLabel = false

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    if (/^##\s+/.test(line)) {
      title = line.replace(/^##\s+/, "").trim()
      side = "none"
      continue
    }
    const kickerMatch = /^kicker\s*:?\s+(.+)$/i.exec(line)
    if (kickerMatch) {
      kicker = kickerMatch[1].trim()
      continue
    }
    const statMatch = /^stat\s*:?\s+(.+)$/i.exec(line)
    if (statMatch) {
      stat = statMatch[1].trim()
      expectStatLabel = true
      side = "none"
      continue
    }
    if (/^image\s*$/i.test(line)) {
      image = true
      continue
    }
    const leftMatch = /^left\s+(.+)$/i.exec(line)
    if (leftMatch) {
      leftTitle = leftMatch[1].trim()
      side = "left"
      continue
    }
    const rightMatch = /^right\s+(.+)$/i.exec(line)
    if (rightMatch) {
      rightTitle = rightMatch[1].trim()
      side = "right"
      continue
    }
    if (side === "left") {
      leftBody = joinLine(leftBody, line)
      continue
    }
    if (side === "right") {
      rightBody = joinLine(rightBody, line)
      continue
    }
    if (line.startsWith(">")) {
      const inner = line.replace(/^>\s?/, "").trim()
      if (/^[—–-]/.test(inner) || /^attribution\s*:/i.test(inner)) {
        attribution = inner.replace(/^[—–-]\s*/, "").replace(/^attribution\s*:\s*/i, "").trim()
      } else {
        quote = joinLine(quote, inner)
      }
      continue
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line)
    if (bullet) {
      const parsed = splitBullet(bullet[1])
      items.push({ id: uid(), title: parsed.title, detail: parsed.detail })
      continue
    }
    if (expectStatLabel && !statLabel) {
      statLabel = line
      expectStatLabel = false
      continue
    }
    if (image) {
      bodyLines.push(line)
      continue
    }
    if (!title) {
      title = line
      continue
    }
    if (!subtitle && bodyLines.length === 0) {
      subtitle = line
      continue
    }
    bodyLines.push(line)
  }

  const body = bodyLines.join(" ")
  const layout = chooseLayout({ quote, stat, leftTitle, rightTitle, items, image })
  if (layout === "comparison") {
    leftKicker = "Left"
    rightKicker = "Right"
  }

  return createSlide(layout, {
    kicker,
    title: title || "Untitled",
    subtitle,
    body,
    stat,
    statLabel,
    quote,
    attribution,
    items,
    leftKicker,
    leftTitle,
    leftBody,
    rightKicker,
    rightTitle,
    rightBody,
  })
}

function chooseLayout(input: {
  quote: string
  stat: string
  leftTitle: string
  rightTitle: string
  items: SlideItem[]
  image: boolean
}): Layout {
  if (input.quote) return "quote"
  if (input.stat) return "stat"
  if (input.leftTitle || input.rightTitle) return "comparison"
  if (input.items.length > 0) return "list"
  if (input.image) return "image-text"
  return "title"
}
