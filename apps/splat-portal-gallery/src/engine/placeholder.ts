import {
  DataTexture,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
  type Color,
} from "three"

/** A 1×1 texture used before the first offscreen capture lands. */
export function placeholder1x1(color: Color): DataTexture {
  const data = new Uint8Array([
    Math.round(color.r * 255),
    Math.round(color.g * 255),
    Math.round(color.b * 255),
    255,
  ])
  const tex = new DataTexture(data, 1, 1, RGBAFormat, UnsignedByteType)
  tex.colorSpace = SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
