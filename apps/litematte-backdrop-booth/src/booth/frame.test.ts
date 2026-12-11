import { expect, test } from "bun:test"

import { coverCrop } from "./frame.ts"

test("equal aspects keep the full frame", () => {
  const crop = coverCrop(100, 100, 50, 50)
  expect(crop.sx).toBe(0)
  expect(crop.sy).toBe(0)
  expect(crop.sw).toBe(100)
  expect(crop.sh).toBe(100)
})

test("a wide frame cropped to portrait cuts the sides", () => {
  const crop = coverCrop(960, 540, 720, 1280)
  expect(crop.sy).toBe(0)
  expect(crop.sh).toBe(540)
  expect(crop.sw).toBeCloseTo(303.75)
  expect(crop.sx).toBeCloseTo(328.125)
})

test("a tall frame cropped to landscape cuts the top and bottom", () => {
  const crop = coverCrop(540, 960, 1280, 720)
  expect(crop.sx).toBe(0)
  expect(crop.sw).toBe(540)
  expect(crop.sh).toBeCloseTo(303.75)
  expect(crop.sy).toBeCloseTo(328.125)
})
