/**
 * Separable box blur on the model-grid mask. Radius 0 returns the same buffer.
 * The LiteMatte compositor still applies its contrast boost, so a wider blur
 * is what actually softens the edge.
 */
export function softenMask(
  mask: Uint8Array,
  width: number,
  height: number,
  radius: number,
): Uint8Array {
  const r = Math.round(radius)
  if (r <= 0 || width <= 0 || height <= 0) return mask
  const horizontal = new Uint8Array(mask.length)
  const vertical = new Uint8Array(mask.length)
  const window = r * 2 + 1

  for (let y = 0; y < height; y++) {
    const row = y * width
    let sum = 0
    for (let k = -r; k <= r; k++) {
      const x = Math.min(width - 1, Math.max(0, k))
      sum += mask[row + x] ?? 0
    }
    for (let x = 0; x < width; x++) {
      horizontal[row + x] = Math.round(sum / window)
      const incoming = mask[row + Math.min(width - 1, x + r + 1)] ?? 0
      const outgoing = mask[row + Math.max(0, x - r)] ?? 0
      sum += incoming - outgoing
    }
  }

  for (let x = 0; x < width; x++) {
    let sum = 0
    for (let k = -r; k <= r; k++) {
      const y = Math.min(height - 1, Math.max(0, k))
      sum += horizontal[y * width + x] ?? 0
    }
    for (let y = 0; y < height; y++) {
      vertical[y * width + x] = Math.round(sum / window)
      const incoming = horizontal[Math.min(height - 1, y + r + 1) * width + x] ?? 0
      const outgoing = horizontal[Math.max(0, y - r) * width + x] ?? 0
      sum += incoming - outgoing
    }
  }

  return vertical
}
