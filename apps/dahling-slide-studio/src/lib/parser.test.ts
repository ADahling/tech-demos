import { describe, expect, test } from "bun:test"

import { SAMPLE_OUTLINE, parseOutline } from "@/lib/parser"

describe("parseOutline", () => {
  test("turns the sample outline into a named deck of mixed layouts", () => {
    const result = parseOutline(SAMPLE_OUTLINE)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.name).toBe("Office hours offer")
    expect(result.slides.map((slide) => slide.layout)).toEqual([
      "title",
      "list",
      "stat",
      "quote",
      "comparison",
      "image-text",
    ])
    expect(result.slides[0]).toMatchObject({
      kicker: "Dahling Digital",
      title: "The offer",
      subtitle: "A working session for the website you keep putting off.",
    })
    expect(result.slides[1].items[0]).toMatchObject({
      title: "The headline",
      detail: "Say the offer in one breath.",
    })
    expect(result.slides[2]).toMatchObject({
      title: "The number",
      stat: "90",
      statLabel: "minutes, then you leave with a homepage outline",
    })
    expect(result.slides[3]).toMatchObject({
      quote: "I finally know what the page is for.",
      attribution: "Sample, Dahling Digital Daily",
    })
    expect(result.slides[4]).toMatchObject({
      leftTitle: "A contact form",
      leftBody: "Hope, buried under the fold.",
      rightTitle: "A booked call",
      rightBody: "The only next step on the page.",
    })
    expect(result.slides[5].body).toContain("stock skyline")
  })

  test("accepts a slide split by a rule instead of a heading", () => {
    const result = parseOutline("Open with the offer\nOne sentence.\n\n---\n- Proof\n- A way to book")
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.slides).toHaveLength(2)
    expect(result.slides[0].layout).toBe("title")
    expect(result.slides[0].title).toBe("Open with the offer")
    expect(result.slides[1].layout).toBe("list")
    expect(result.slides[1].items).toHaveLength(2)
  })

  test("rejects an empty paste", () => {
    const result = parseOutline("   \n")
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toContain("Paste")
  })
})
