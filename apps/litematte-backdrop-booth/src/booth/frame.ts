export type Crop = { sx: number; sy: number; sw: number; sh: number }

/** Center-crop `src` so it covers `dst` without stretching. */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number): Crop {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { sx: 0, sy: 0, sw: Math.max(0, srcW), sh: Math.max(0, srcH) }
  }
  const srcAspect = srcW / srcH
  const dstAspect = dstW / dstH
  if (srcAspect > dstAspect) {
    const sh = srcH
    const sw = srcH * dstAspect
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh }
  }
  const sw = srcW
  const sh = srcW / dstAspect
  return { sx: 0, sy: (srcH - sh) / 2, sw, sh }
}
