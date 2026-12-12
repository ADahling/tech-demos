import { HANDLE } from "./brand"

export type WatermarkLayout = {
  badgeSize: number
  fontPx: number
  pillX: number
  pillY: number
  pillW: number
  pillH: number
  badgeX: number
  badgeY: number
  textX: number
  textY: number
  radius: number
}

/** Place the Turbo badge and handle on a bottom-center pill that stays inside the frame. */
export function watermarkLayout(width: number, height: number, textWidth: number): WatermarkLayout {
  const badgeSize = Math.round(Math.min(Math.max(height * 0.048, 36), 96))
  const fontPx = Math.max(11, Math.round(badgeSize * 0.3))
  const pad = Math.round(badgeSize * 0.22)
  const gap = Math.round(badgeSize * 0.2)
  const pillH = Math.round(badgeSize + pad * 1.15)
  const pillW = Math.round(pad + badgeSize + gap + textWidth + pad)
  const margin = Math.round(Math.max(10, height * 0.028))
  const pillX = Math.round((width - pillW) / 2)
  const pillY = height - margin - pillH
  const badgeX = pillX + Math.round((pillH - badgeSize) / 2)
  const badgeY = pillY + Math.round((pillH - badgeSize) / 2)
  return {
    badgeSize,
    fontPx,
    pillX,
    pillY,
    pillW,
    pillH,
    badgeX,
    badgeY,
    textX: badgeX + badgeSize + gap,
    textY: pillY + pillH / 2,
    radius: pillH / 2,
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

/**
 * Burn the Turbo badge and handle into a 2D frame. Call this on the export
 * canvas, not as a DOM overlay.
 */
export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  badge: CanvasImageSource,
  width: number,
  height: number,
): void {
  ctx.save()
  let fontPx = Math.round(Math.min(Math.max(height * 0.048, 36), 96) * 0.3)
  ctx.font = `600 ${fontPx}px "Playfair Display Variable", Georgia, serif`
  let textWidth = ctx.measureText(HANDLE).width
  let layout = watermarkLayout(width, height, textWidth)
  while (layout.pillW > width * 0.94 && fontPx > 11) {
    fontPx -= 1
    ctx.font = `600 ${fontPx}px "Playfair Display Variable", Georgia, serif`
    textWidth = ctx.measureText(HANDLE).width
    layout = watermarkLayout(width, height, textWidth)
  }

  ctx.shadowColor = "rgba(0,0,0,0.55)"
  ctx.shadowBlur = Math.max(8, layout.badgeSize * 0.35)
  ctx.shadowOffsetY = Math.max(2, layout.badgeSize * 0.08)
  roundRect(ctx, layout.pillX, layout.pillY, layout.pillW, layout.pillH, layout.radius)
  ctx.fillStyle = "rgba(12, 8, 10, 0.78)"
  ctx.fill()
  ctx.shadowColor = "transparent"
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.lineWidth = Math.max(1, layout.badgeSize * 0.035)
  ctx.strokeStyle = "rgba(246, 231, 212, 0.55)"
  ctx.stroke()

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(badge, layout.badgeX, layout.badgeY, layout.badgeSize, layout.badgeSize)
  ctx.fillStyle = "#F6E7D4"
  ctx.textAlign = "left"
  ctx.textBaseline = "middle"
  ctx.fillText(HANDLE, layout.textX, layout.textY)
  ctx.restore()
}
