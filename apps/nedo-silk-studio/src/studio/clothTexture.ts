import * as THREE from "three"

import type { PrintSettings } from "./types"

const SIZE = 1024
const SERIF = '"Playfair Display Variable", "Playfair Display", Georgia, serif'

/** Relative luminance of #rrggbb, 0..1. */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 0xff) / 255
  const g = ((n >> 8) & 0xff) / 255
  const b = (n & 0xff) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Paints the cloth print (base color, optional logo image, optional text) onto
 * an offscreen canvas used as the cloth's color texture. Everything stays in
 * the browser — uploaded images are decoded locally and drawn here.
 */
export class ClothTexturePainter {
  readonly texture: THREE.CanvasTexture
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D

  constructor() {
    this.canvas = document.createElement("canvas")
    this.canvas.width = SIZE
    this.canvas.height = SIZE
    this.ctx = this.canvas.getContext("2d")!
    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.anisotropy = 8
  }

  paint(color: string, print: PrintSettings): void {
    const ctx = this.ctx
    ctx.clearRect(0, 0, SIZE, SIZE)

    ctx.fillStyle = color
    ctx.fillRect(0, 0, SIZE, SIZE)

    // Subtle radial depth so a plain color still reads as dyed fabric.
    const glow = ctx.createRadialGradient(
      SIZE * 0.5,
      SIZE * 0.42,
      SIZE * 0.1,
      SIZE * 0.5,
      SIZE * 0.5,
      SIZE * 0.75,
    )
    glow.addColorStop(0, "rgba(255,255,255,0.10)")
    glow.addColorStop(1, "rgba(0,0,0,0.12)")
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, SIZE, SIZE)

    const ink = luminance(color) > 0.55 ? "#1a060f" : "#f6efe4"
    const hasImage = print.image !== null
    const hasText = print.text.trim().length > 0

    if (hasImage) {
      const img = print.image!
      const maxW = SIZE * 0.56
      const maxH = hasText ? SIZE * 0.42 : SIZE * 0.56
      const scale = Math.min(maxW / img.width, maxH / img.height)
      const w = img.width * scale
      const h = img.height * scale
      const cy = hasText ? SIZE * 0.38 : SIZE * 0.5
      ctx.drawImage(img, (SIZE - w) / 2, cy - h / 2, w, h)
    }

    if (hasText) {
      const text = print.text.trim()
      let fontSize = SIZE * 0.17
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      const fit = (px: number) => {
        ctx.font = `500 ${px}px ${SERIF}`
        return ctx.measureText(text).width
      }
      while (fontSize > 24 && fit(fontSize) > SIZE * 0.82) {
        fontSize *= 0.92
      }
      const cy = hasImage ? SIZE * 0.72 : SIZE * 0.5
      ctx.fillStyle = ink
      ctx.fillText(text, SIZE / 2, cy)

      // Hairline flourishes on either side of the wordmark.
      const textW = ctx.measureText(text).width
      const lineY = cy + fontSize * 0.02
      const gap = fontSize * 0.45
      const edge = SIZE * 0.12
      ctx.strokeStyle = ink
      ctx.globalAlpha = 0.55
      ctx.lineWidth = Math.max(2, fontSize * 0.02)
      ctx.beginPath()
      ctx.moveTo(edge, lineY)
      ctx.lineTo(SIZE / 2 - textW / 2 - gap, lineY)
      ctx.moveTo(SIZE / 2 + textW / 2 + gap, lineY)
      ctx.lineTo(SIZE - edge, lineY)
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    this.texture.needsUpdate = true
  }

  dispose(): void {
    this.texture.dispose()
  }
}

/** Ensures the serif face is ready before first paint so canvas text uses it. */
export async function ensureSerifLoaded(): Promise<void> {
  try {
    await document.fonts.load('500 100px "Playfair Display Variable"')
  } catch {
    // Canvas falls back to Georgia; not fatal.
  }
}
