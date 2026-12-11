const PINK = "#FF3EA5"
const CREAM = "#F6F1E7"

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

/** Burned into the export canvas, so the name travels with the PNG and WebM. */
export function drawLowerThird(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  name: string,
  detail: string,
): void {
  const title = name.trim()
  const sub = detail.trim()
  if (!title && !sub) return
  const pad = Math.round(width * 0.045)
  const barH = Math.round(height * (title && sub ? 0.15 : 0.1))
  const barW = Math.min(Math.round(width * 0.78), Math.round(width - pad * 2))
  const x = pad
  const y = height - barH - Math.round(height * 0.05)
  ctx.save()
  traceRoundRect(ctx, x, y, barW, barH, Math.round(barH * 0.18))
  ctx.fillStyle = "rgba(12, 8, 12, 0.78)"
  ctx.fill()
  ctx.fillStyle = PINK
  ctx.fillRect(x, y, Math.max(4, Math.round(width * 0.007)), barH)
  const titleSize = Math.round(height * 0.046)
  const subSize = Math.round(height * 0.028)
  const textX = x + Math.round(width * 0.03)
  const maxW = barW - (textX - x) - pad * 0.4
  ctx.textBaseline = "top"
  ctx.fillStyle = CREAM
  ctx.font = `600 ${titleSize}px "Playfair Display Variable", Georgia, serif`
  ctx.fillText(title || sub, textX, y + barH * (title && sub ? 0.2 : 0.28), maxW)
  if (title && sub) {
    ctx.fillStyle = PINK
    ctx.font = `500 ${subSize}px "Geist Variable", sans-serif`
    ctx.fillText(sub, textX, y + barH * 0.58, maxW)
  }
  ctx.restore()
}
