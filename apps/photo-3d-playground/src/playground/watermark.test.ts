import { expect, test } from "bun:test"

import { watermarkLayout } from "./watermark"

test("the Turbo pill sits bottom-center and inside a vertical frame", () => {
  const width = 720
  const height = 1280
  const layout = watermarkLayout(width, height, 280)
  expect(layout.pillX).toBeGreaterThanOrEqual(0)
  expect(layout.pillX + layout.pillW).toBeLessThanOrEqual(width)
  expect(layout.pillY + layout.pillH).toBeLessThanOrEqual(height)
  expect(layout.pillY).toBeGreaterThan(height * 0.8)
  const center = layout.pillX + layout.pillW / 2
  expect(Math.abs(center - width / 2)).toBeLessThan(2)
  expect(layout.badgeX).toBeGreaterThanOrEqual(layout.pillX)
  expect(layout.badgeY).toBeGreaterThanOrEqual(layout.pillY)
  expect(layout.textX).toBeGreaterThan(layout.badgeX)
})

test("the pill stays inside a 1080 export frame", () => {
  const layout = watermarkLayout(1080, 1920, 280)
  expect(layout.pillX).toBeGreaterThanOrEqual(0)
  expect(layout.pillX + layout.pillW).toBeLessThanOrEqual(1080)
  expect(layout.pillY + layout.pillH).toBeLessThanOrEqual(1920)
  expect(layout.badgeSize).toBeGreaterThanOrEqual(80)
})

test("the pill stays inside a square frame", () => {
  const layout = watermarkLayout(720, 720, 220)
  expect(layout.pillX).toBeGreaterThanOrEqual(0)
  expect(layout.pillX + layout.pillW).toBeLessThanOrEqual(720)
  expect(layout.pillY).toBeGreaterThan(720 * 0.75)
})
