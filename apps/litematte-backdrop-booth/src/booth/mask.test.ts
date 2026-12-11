import { expect, test } from "bun:test"

import { softenMask } from "./mask.ts"

test("radius 0 returns the same buffer", () => {
  const mask = new Uint8Array([0, 255, 0])
  expect(softenMask(mask, 3, 1, 0)).toBe(mask)
})

test("a spike spreads into its neighbors", () => {
  const width = 5
  const height = 5
  const mask = new Uint8Array(width * height)
  mask[2 * width + 2] = 255
  const soft = softenMask(mask, width, height, 1)
  expect(soft).not.toBe(mask)
  expect(mask[2 * width + 2]).toBe(255)
  expect(soft[2 * width + 2]).toBeGreaterThan(0)
  expect(soft[2 * width + 1]).toBeGreaterThan(0)
  expect(soft[1 * width + 2]).toBeGreaterThan(0)
  expect(soft[0]).toBe(0)
})
