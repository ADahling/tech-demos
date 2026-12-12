import { DEPTH_EDGE, DEPTH_RANGE, MESH_LONG_SIDE } from "./brand"

/** 0 is near, 1 is far. NaN marks a pixel the mesh should skip. */
export type DepthGrid = {
  u: Float32Array
  width: number
  height: number
}

export function meshSize(
  imageWidth: number,
  imageHeight: number,
  longSide = MESH_LONG_SIDE,
): { width: number; height: number } {
  if (imageWidth >= imageHeight) {
    return {
      width: longSide,
      height: Math.max(2, Math.round((longSide * imageHeight) / imageWidth)),
    }
  }
  return {
    height: longSide,
    width: Math.max(2, Math.round((longSide * imageWidth) / imageHeight)),
  }
}

/**
 * Depth Anything's raw output is a disparity: larger means closer.
 * Percentile clip keeps a bright window or a black corner from flattening the dog.
 * Returns 0 near … 1 far.
 */
export function disparityToU(values: ArrayLike<number>): Float32Array {
  const copy = Float32Array.from(values)
  copy.sort()
  const at = (fraction: number) =>
    copy[Math.min(copy.length - 1, Math.max(0, Math.floor(fraction * (copy.length - 1))))] ?? 0
  const lo = at(0.02)
  const hi = at(0.98)
  const span = hi - lo || 1
  const u = new Float32Array(values.length)
  for (let i = 0; i < values.length; i++) {
    const near = Math.min(1, Math.max(0, ((values[i] ?? 0) - lo) / span))
    u[i] = 1 - near
  }
  return u
}

export function resample(
  src: Float32Array,
  sw: number,
  sh: number,
  dw: number,
  dh: number,
): Float32Array {
  const out = new Float32Array(dw * dh)
  for (let y = 0; y < dh; y++) {
    const fy = ((y + 0.5) / dh) * sh - 0.5
    const y0 = Math.max(0, Math.min(sh - 1, Math.floor(fy)))
    const y1 = Math.max(0, Math.min(sh - 1, y0 + 1))
    const ty = fy - Math.floor(fy)
    for (let x = 0; x < dw; x++) {
      const fx = ((x + 0.5) / dw) * sw - 0.5
      const x0 = Math.max(0, Math.min(sw - 1, Math.floor(fx)))
      const x1 = Math.max(0, Math.min(sw - 1, x0 + 1))
      const tx = fx - Math.floor(fx)
      const v00 = src[y0 * sw + x0] ?? 0
      const v10 = src[y0 * sw + x1] ?? 0
      const v01 = src[y1 * sw + x0] ?? 0
      const v11 = src[y1 * sw + x1] ?? 0
      const tyClamped = Math.min(1, Math.max(0, ty))
      const txClamped = Math.min(1, Math.max(0, tx))
      out[y * dw + x] =
        v00 * (1 - txClamped) * (1 - tyClamped) +
        v10 * txClamped * (1 - tyClamped) +
        v01 * (1 - txClamped) * tyClamped +
        v11 * txClamped * tyClamped
    }
  }
  return out
}

/**
 * Spread a cliff across a short ramp. Interior shading stays put; only a step
 * steeper than `maxStep` (in 0…1 depth, per pixel) is pulled in. That keeps the
 * dogs forward without the torn silhouette a hard cut leaves on a noisy edge.
 */
export function softenDepth(u: Float32Array, w: number, h: number, maxStep: number): Float32Array {
  const current = new Float32Array(u.length)
  current.set(u)
  const next = new Float32Array(u.length)
  const passes = 36
  for (let pass = 0; pass < passes; pass++) {
    next.set(current)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        let v = current[p] ?? 0
        if (!Number.isFinite(v)) {
          next[p] = v
          continue
        }
        const pull = (q: number) => {
          const n = current[q]
          if (n === undefined || !Number.isFinite(n)) return
          if (v > n + maxStep) v = n + maxStep
          else if (v < n - maxStep) v = n - maxStep
        }
        if (x > 0) pull(p - 1)
        if (x + 1 < w) pull(p + 1)
        if (y > 0) pull(p - w)
        if (y + 1 < h) pull(p + w)
        next[p] = v
      }
    }
    current.set(next)
  }
  return current
}

/** Split a bimodal depth grid. Returns a 0…1 threshold, or 0.5 when the photo is flat. */
export function otsuThreshold(u: Float32Array): number {
  const bins = 64
  const hist = new Float64Array(bins)
  let count = 0
  for (let i = 0; i < u.length; i++) {
    const v = u[i] ?? Number.NaN
    if (!Number.isFinite(v)) continue
    hist[Math.min(bins - 1, Math.max(0, Math.floor(v * bins)))]!++
    count++
  }
  if (count === 0) return 0.5
  let sum = 0
  for (let i = 0; i < bins; i++) sum += i * (hist[i] ?? 0)
  let background = 0
  let weight = 0
  let best = 0
  let threshold = 0.5
  for (let i = 0; i < bins; i++) {
    const bin = hist[i] ?? 0
    weight += bin
    if (weight === 0) continue
    const rest = count - weight
    if (rest === 0) break
    background += i * bin
    const between = (weight / count) * (rest / count) * (background / weight - (sum - background) / rest) ** 2
    if (between > best) {
      best = between
      threshold = (i + 1) / bins
    }
  }
  return threshold
}

/**
 * 1 on the near subject, 0 on the backdrop. The binary edge is blurred and
 * kept only where it is solid, so the outline is one clean curve.
 */
export function subjectMask(u: Float32Array, w: number, h: number, radius = 5): Uint8Array {
  const threshold = otsuThreshold(u)
  const raw = new Float32Array(u.length)
  for (let i = 0; i < u.length; i++) raw[i] = (u[i] ?? 1) < threshold ? 1 : 0
  const blurred = blurDepth(raw, w, h, radius)
  const mask = new Uint8Array(u.length)
  for (let i = 0; i < blurred.length; i++) mask[i] = (blurred[i] ?? 0) >= 0.62 ? 1 : 0
  return mask
}

/** Separable blur. Softens a one-pixel depth cliff into a short bevel. */
export function blurDepth(u: Float32Array, w: number, h: number, radius: number): Float32Array {
  const sigma = Math.max(radius / 2, 0.5)
  const kernel: number[] = []
  let weight = 0
  for (let i = -radius; i <= radius; i++) {
    const sample = Math.exp(-(i * i) / (2 * sigma * sigma))
    kernel.push(sample)
    weight += sample
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] = (kernel[i] ?? 0) / weight
  const horizontal = new Float32Array(u.length)
  const out = new Float32Array(u.length)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0
      let wsum = 0
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.min(w - 1, Math.max(0, x + k))
        const v = u[y * w + xx] ?? Number.NaN
        if (!Number.isFinite(v)) continue
        const wt = kernel[k + radius] ?? 0
        sum += v * wt
        wsum += wt
      }
      horizontal[y * w + x] = wsum > 0 ? sum / wsum : (u[y * w + x] ?? 0)
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0
      let wsum = 0
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.min(h - 1, Math.max(0, y + k))
        const v = horizontal[yy * w + x] ?? Number.NaN
        if (!Number.isFinite(v)) continue
        const wt = kernel[k + radius] ?? 0
        sum += v * wt
        wsum += wt
      }
      out[y * w + x] = wsum > 0 ? sum / wsum : (horizontal[y * w + x] ?? 0)
    }
  }
  return out
}

/** Edge-preserving blur. Adapted from playbanana3 (MIT). Sigma is in 0…1 depth units. */
export function smoothDepth(
  u: Float32Array,
  w: number,
  h: number,
  passes: number,
  sigma: number,
): Float32Array {
  const current = new Float32Array(u.length)
  current.set(u)
  const next = new Float32Array(u.length)
  for (let k = 0; k < passes; k++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        const c = current[p] ?? 0
        if (!Number.isFinite(c)) {
          next[p] = c
          continue
        }
        let sum = 0
        let wsum = 0
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy
          if (yy < 0 || yy >= h) continue
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx
            if (xx < 0 || xx >= w) continue
            const q = current[yy * w + xx] ?? Number.NaN
            if (!Number.isFinite(q)) continue
            const d = (q - c) / sigma
            const wt = Math.exp(-d * d)
            sum += q * wt
            wsum += wt
          }
        }
        next[p] = wsum > 0 ? sum / wsum : c
      }
    }
    current.set(next)
  }
  return current
}

/** Log-depth metres. 0 in `u` lands at 1 m, 1 lands at `range` metres. */
export function toLogDepth(u: Float32Array, range = DEPTH_RANGE): Float32Array {
  const logR = Math.log(range)
  const L = new Float32Array(u.length)
  for (let i = 0; i < u.length; i++) {
    const v = u[i] ?? Number.NaN
    L[i] = Number.isFinite(v) ? logR * Math.min(1, Math.max(0, v)) : Number.NaN
  }
  return L
}

/**
 * Breaks between pixels the mesh must not bridge.
 * Adapted from playbanana3's findBreaks, without a normal map: a step larger
 * than `edge` (as a relative depth jump) cuts the surface.
 */
export function findBreaks(
  L: Float32Array,
  w: number,
  h: number,
  edge = DEPTH_EDGE,
): { bR: Uint8Array; bD: Uint8Array } {
  const T = Math.log(1 + edge)
  const bR = new Uint8Array(w * h)
  const bD = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x
      const a = L[p] ?? Number.NaN
      if (x < w - 1) {
        const d = (L[p + 1] ?? Number.NaN) - a
        bR[p] = Number.isFinite(a) && Number.isFinite(L[p + 1]) && Math.abs(d) <= T ? 0 : 1
      } else {
        bR[p] = 1
      }
      if (y < h - 1) {
        const d = (L[p + w] ?? Number.NaN) - a
        bD[p] = Number.isFinite(a) && Number.isFinite(L[p + w]) && Math.abs(d) <= T ? 0 : 1
      } else {
        bD[p] = 1
      }
    }
  }
  return { bR, bD }
}

const MAGIC = "D3D1"

export function encodeDepthFile(grid: DepthGrid): ArrayBuffer {
  const buffer = new ArrayBuffer(12 + grid.u.byteLength)
  const view = new DataView(buffer)
  view.setUint8(0, MAGIC.charCodeAt(0))
  view.setUint8(1, MAGIC.charCodeAt(1))
  view.setUint8(2, MAGIC.charCodeAt(2))
  view.setUint8(3, MAGIC.charCodeAt(3))
  view.setUint32(4, grid.width, true)
  view.setUint32(8, grid.height, true)
  new Float32Array(buffer, 12).set(grid.u)
  return buffer
}

export function decodeDepthFile(buffer: ArrayBuffer): DepthGrid {
  if (buffer.byteLength < 12) throw new Error("Depth file is empty")
  const view = new DataView(buffer)
  const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))
  if (magic !== MAGIC) throw new Error("Depth file is not a Dahling depth grid")
  const width = view.getUint32(4, true)
  const height = view.getUint32(8, true)
  const count = width * height
  if (width < 2 || height < 2 || buffer.byteLength < 12 + count * 4) {
    throw new Error("Depth file is the wrong size")
  }
  return { u: new Float32Array(buffer.slice(12, 12 + count * 4)), width, height }
}
