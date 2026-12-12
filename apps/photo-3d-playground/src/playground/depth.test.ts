import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, test } from "bun:test"

import { MESH_LONG_SIDE } from "./brand"
import { decodeDepthFile, disparityToU, findBreaks, meshSize, otsuThreshold, resample, softenDepth, subjectMask, toLogDepth } from "./depth"

test("near disparity maps to a smaller depth value than far disparity", () => {
  const u = disparityToU([0, 10, 20, 30, 40])
  const near = u[4] ?? 1
  const far = u[0] ?? 0
  expect(near).toBeLessThan(far)
})

test("a depth cliff cuts the mesh and a gentle slope does not", () => {
  const w = 4
  const h = 2
  const L = new Float32Array(w * h).fill(1)
  L[1] = 1.01
  const gentle = findBreaks(L, w, h, 0.08)
  expect(gentle.bR[0]).toBe(0)

  L[1] = 2.2
  const cliff = findBreaks(L, w, h, 0.08)
  expect(cliff.bR[0]).toBe(1)
})

test("a depth cliff is spread into a ramp and a flat field stays flat", () => {
  const w = 8
  const h = 1
  const u = Float32Array.of(0, 0, 0, 0, 1, 1, 1, 1)
  const soft = softenDepth(u, w, h, 0.2)
  expect(soft[0] ?? 1).toBeLessThan(soft[7] ?? 0)
  let maxStep = 0
  for (let i = 1; i < w; i++) maxStep = Math.max(maxStep, Math.abs((soft[i] ?? 0) - (soft[i - 1] ?? 0)))
  expect(maxStep).toBeLessThanOrEqual(0.2 + 1e-4)
  const flat = softenDepth(Float32Array.of(0.4, 0.4, 0.4, 0.4), 2, 2, 0.05)
  for (const value of flat) expect(value).toBeCloseTo(0.4, 4)
})

test("a near subject splits from a far backdrop", () => {
  const w = 10
  const h = 8
  const u = new Float32Array(w * h).fill(0.9)
  for (let y = 2; y < 6; y++) for (let x = 3; x < 7; x++) u[y * w + x] = 0.15
  const threshold = otsuThreshold(u)
  expect(0.15).toBeLessThan(threshold)
  expect(threshold).toBeLessThan(0.9)
  const mask = subjectMask(u, w, h, 1)
  expect(mask[4 * w + 5]).toBe(1)
  expect(mask[0]).toBe(0)
})

test("log depth grows as the photo gets farther", () => {
  const L = toLogDepth(Float32Array.of(0, 1), 4)
  expect(Math.exp(L[0] ?? 0)).toBeCloseTo(1, 5)
  expect(Math.exp(L[1] ?? 0)).toBeCloseTo(4, 5)
})

test("resampling a flat field stays flat", () => {
  const src = new Float32Array(4).fill(0.4)
  const out = resample(src, 2, 2, 5, 3)
  for (const value of out) expect(value).toBeCloseTo(0.4, 4)
})

test("Turbo's committed depth matches the mesh size", () => {
  const size = meshSize(2048, 1143)
  expect(size.width).toBe(MESH_LONG_SIDE)
  const here = dirname(fileURLToPath(import.meta.url))
  const buf = readFileSync(join(here, "../../public/turbo-depth.bin"))
  const grid = decodeDepthFile(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
  expect(grid.width).toBe(size.width)
  expect(grid.height).toBe(size.height)
  expect(grid.u.length).toBe(size.width * size.height)
  let near = 0
  for (const value of grid.u) if (value < 0.35) near++
  expect(near).toBeGreaterThan(1000)
})
