import { expect, test } from "bun:test"

import { cleanHeadline, HEADLINE_MAX } from "./headline"
import { THEMES } from "./themes.js"

test("a blank headline falls back to the book title", () => {
  expect(cleanHeadline("   ")).toBe("Dahling Dreams")
  expect(cleanHeadline("\n\t")).toBe("Dahling Dreams")
})

test("headline whitespace collapses and the line stays short enough for the banner", () => {
  expect(cleanHeadline("hot   pink")).toBe("hot pink")
  expect(Array.from(cleanHeadline("p".repeat(80))).length).toBe(HEADLINE_MAX)
})

test("every theme keeps a light stock and the pink lead", () => {
  for (const theme of Object.values(THEMES)) {
    expect(theme.stock.startsWith("#f")).toBe(true)
    expect(theme.pink).toBe("#ff3ea5")
    expect(theme.banner.length).toBeGreaterThan(3)
    expect(theme.key.length).toBeGreaterThan(3)
  }
})
