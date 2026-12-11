import type { PresetId } from "@/booth/types"
import { assertNever } from "@/booth/types"

const PINK = "#FF3EA5"
const CREAM = "#F6F1E7"
const GOLD = "#E0C48A"
const GOLD_DEEP = "#A6843E"

function unit(width: number, height: number): number {
  return Math.min(width, height)
}

function vignette(ctx: CanvasRenderingContext2D, width: number, height: number, alpha: number): void {
  const g = ctx.createRadialGradient(
    width / 2,
    height / 2,
    unit(width, height) * 0.2,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72,
  )
  g.addColorStop(0, "rgba(0,0,0,0)")
  g.addColorStop(1, `rgba(0,0,0,${alpha})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, width, height)
}

function hash(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

function drawPink(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = "#14080f"
  ctx.fillRect(0, 0, width, height)
  const spot = ctx.createRadialGradient(
    width * 0.5,
    height * 0.28,
    0,
    width * 0.5,
    height * 0.4,
    Math.max(width, height) * 0.62,
  )
  spot.addColorStop(0, "rgba(255, 62, 165, 0.95)")
  spot.addColorStop(0.35, "rgba(255, 62, 165, 0.45)")
  spot.addColorStop(0.7, "rgba(90, 16, 52, 0.35)")
  spot.addColorStop(1, "rgba(12, 6, 10, 0)")
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, width, height)
  const floor = ctx.createRadialGradient(
    width * 0.5,
    height * 1.02,
    width * 0.05,
    width * 0.5,
    height * 1.05,
    width * 0.55,
  )
  floor.addColorStop(0, "rgba(255, 62, 165, 0.35)")
  floor.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = floor
  ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.18
  for (let i = 0; i < 80; i++) {
    const x = hash(i, 2) * width
    const y = hash(i, 9) * height
    ctx.fillStyle = CREAM
    ctx.fillRect(x, y, 1.5, 1.5)
  }
  ctx.globalAlpha = 1
  vignette(ctx, width, height, 0.45)
}

function drawMarble(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const base = ctx.createLinearGradient(0, 0, width, height)
  base.addColorStop(0, "#F7F1E6")
  base.addColorStop(0.5, "#E7D5C4")
  base.addColorStop(1, "#F3E6DC")
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < 14; i++) {
    ctx.beginPath()
    ctx.moveTo(hash(i, 1) * width, hash(i, 2) * height)
    ctx.bezierCurveTo(
      hash(i, 3) * width,
      hash(i, 4) * height,
      hash(i, 5) * width,
      hash(i, 6) * height,
      hash(i, 7) * width,
      hash(i, 8) * height,
    )
    ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 62, 165, 0.18)" : "rgba(120, 96, 84, 0.22)"
    ctx.lineWidth = unit(width, height) * (0.004 + hash(i, 9) * 0.012)
    ctx.stroke()
  }
  const sheen = ctx.createRadialGradient(width * 0.25, height * 0.2, 0, width * 0.3, height * 0.2, width * 0.45)
  sheen.addColorStop(0, "rgba(255,255,255,0.55)")
  sheen.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, width, height)
  vignette(ctx, width, height, 0.18)
}

function drawLuxe(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = "#070708"
  ctx.fillRect(0, 0, width, height)
  const u = unit(width, height)
  const inset = u * 0.06
  ctx.strokeStyle = GOLD
  ctx.lineWidth = Math.max(1, u * 0.004)
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2)
  ctx.strokeStyle = "rgba(224, 196, 138, 0.45)"
  ctx.strokeRect(inset + u * 0.02, inset + u * 0.02, width - (inset + u * 0.02) * 2, height - (inset + u * 0.02) * 2)
  ctx.save()
  ctx.translate(width / 2, height * 0.58)
  ctx.strokeStyle = "rgba(224, 196, 138, 0.55)"
  ctx.lineWidth = Math.max(1, u * 0.003)
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(angle) * width * 0.42, -Math.sin(angle) * height * 0.28)
    ctx.stroke()
  }
  ctx.restore()
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(224, 196, 138, ${0.15 + hash(i, 4) * 0.5})`
    ctx.beginPath()
    ctx.arc(hash(i, 5) * width, hash(i, 6) * height, u * 0.003, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = GOLD
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const size = Math.max(18, u * 0.055)
  ctx.font = `500 ${size}px "Playfair Display Variable", Georgia, serif`
  ctx.fillText("DAHLIN G", width / 2, height * 0.14)
  ctx.font = `500 ${size * 0.38}px "Geist Variable", sans-serif`
  ctx.fillStyle = GOLD_DEEP
  ctx.fillText("DIGITAL", width / 2, height * 0.14 + size * 0.85)
  ctx.textAlign = "start"
  vignette(ctx, width, height, 0.35)
}

function ridge(x: number, width: number, height: number, seed: number, amp: number): number {
  const t = x / width
  return (
    height * (0.42 + seed * 0.08) +
    Math.sin(t * 6 + seed) * amp +
    Math.sin(t * 13 + seed * 2) * amp * 0.35
  )
}

function drawAspen(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, "#8FB4D4")
  sky.addColorStop(0.45, "#E7F0F6")
  sky.addColorStop(1, "#F7F3EC")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  const layers: Array<{ seed: number; color: string; amp: number }> = [
    { seed: 0.2, color: "#9AABBA", amp: height * 0.06 },
    { seed: 1.1, color: "#D5DEE6", amp: height * 0.05 },
    { seed: 2.4, color: "#F4F7F8", amp: height * 0.045 },
  ]
  for (const layer of layers) {
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let x = 0; x <= width; x += 8) {
      ctx.lineTo(x, ridge(x, width, height, layer.seed, layer.amp))
    }
    ctx.lineTo(width, height)
    ctx.closePath()
    ctx.fillStyle = layer.color
    ctx.fill()
  }
  const ground = height * 0.78
  ctx.fillStyle = "#F7F4EF"
  ctx.fillRect(0, ground, width, height - ground)
  ctx.fillStyle = "#1E3A34"
  const tree = unit(width, height) * 0.09
  for (let i = 0; i < 9; i++) {
    const x = (i + 0.5) * (width / 9) + (hash(i, 3) - 0.5) * tree
    const h = tree * (1.1 + hash(i, 8))
    ctx.beginPath()
    ctx.moveTo(x, ground - h)
    ctx.lineTo(x + h * 0.38, ground)
    ctx.lineTo(x - h * 0.38, ground)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = "rgba(255,255,255,0.85)"
  for (let i = 0; i < 70; i++) {
    ctx.beginPath()
    ctx.arc(hash(i, 11) * width, hash(i, 12) * height * 0.7, 1.2 + hash(i, 13) * 1.6, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawNeon(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = "#120810"
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = "rgba(255,255,255,0.04)"
  ctx.lineWidth = 2
  const row = Math.max(10, height / 28)
  for (let y = 0; y < height; y += row) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  const u = unit(width, height)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const title = "Dahling"
  let size = u * 0.2
  ctx.font = `italic 600 ${size}px "Playfair Display Variable", Georgia, serif`
  while (size > 28 && ctx.measureText(title).width > width * 0.82) {
    size -= 2
    ctx.font = `italic 600 ${size}px "Playfair Display Variable", Georgia, serif`
  }
  const y = height * 0.2
  ctx.shadowColor = PINK
  ctx.shadowBlur = size * 0.45
  ctx.fillStyle = PINK
  ctx.fillText(title, width / 2, y)
  ctx.shadowBlur = size * 0.15
  ctx.fillStyle = "#FFD0E6"
  ctx.fillText(title, width / 2, y)
  ctx.shadowBlur = 0
  ctx.font = `500 ${Math.max(12, size * 0.22)}px "Geist Variable", sans-serif`
  ctx.fillStyle = CREAM
  ctx.letterSpacing = `${Math.max(2, size * 0.08)}px`
  ctx.fillText("DIGITAL", width / 2, y + size * 0.72)
  ctx.letterSpacing = "0px"
  ctx.strokeStyle = PINK
  ctx.lineWidth = Math.max(2, size * 0.04)
  ctx.shadowColor = PINK
  ctx.shadowBlur = 16
  const lineW = Math.min(width * 0.46, ctx.measureText("DIGITAL").width * 3)
  ctx.beginPath()
  ctx.moveTo(width / 2 - lineW / 2, y + size * 0.95)
  ctx.lineTo(width / 2 + lineW / 2, y + size * 0.95)
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.textAlign = "start"
  vignette(ctx, width, height, 0.4)
}

function ornament(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  const g = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.1, x, y, radius)
  g.addColorStop(0, "#FFF6DC")
  g.addColorStop(0.45, color)
  g.addColorStop(1, "#14080c")
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = GOLD
  ctx.fillRect(x - radius * 0.16, y - radius * 1.18, radius * 0.32, radius * 0.22)
}

function drawHoliday(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, "#0E2420")
  bg.addColorStop(1, "#1A120F")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)
  const u = unit(width, height)
  ctx.strokeStyle = "rgba(166, 42, 64, 0.85)"
  ctx.lineWidth = Math.max(6, u * 0.02)
  ctx.beginPath()
  ctx.moveTo(0, height * 0.33)
  for (let x = 0; x <= width; x += 12) {
    ctx.lineTo(x, height * 0.33 + Math.sin(x / 70) * u * 0.04)
  }
  ctx.stroke()
  const colors = [PINK, "#C9A36A", "#F6F1E7", "#8F2436"]
  for (let i = 0; i < 8; i++) {
    const x = width * (0.12 + (i % 4) * 0.25) + (hash(i, 2) - 0.5) * u * 0.08
    const y = height * (i < 4 ? 0.42 : 0.62) + (hash(i, 7) - 0.5) * u * 0.08
    ornament(ctx, x, y, u * (0.045 + hash(i, 5) * 0.03), colors[i % colors.length] ?? PINK)
  }
  ctx.fillStyle = "rgba(255,255,255,0.8)"
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(hash(i, 15) * width, hash(i, 16) * height, 2, 2)
  }
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle = CREAM
  const size = Math.max(22, u * 0.07)
  ctx.font = `italic 600 ${size}px "Playfair Display Variable", Georgia, serif`
  ctx.fillText("happy holidays", width / 2, height * 0.16)
  ctx.font = `500 ${size * 0.32}px "Geist Variable", sans-serif`
  ctx.fillStyle = GOLD
  ctx.fillText("DAHLIN G  DIGITAL", width / 2, height * 0.16 + size * 0.7)
  ctx.textAlign = "start"
  vignette(ctx, width, height, 0.28)
}

export function drawBackdrop(ctx: CanvasRenderingContext2D, id: PresetId, width: number, height: number): void {
  switch (id) {
    case "pink-studio":
      drawPink(ctx, width, height)
      return
    case "cream-marble":
      drawMarble(ctx, width, height)
      return
    case "black-luxe":
      drawLuxe(ctx, width, height)
      return
    case "aspen":
      drawAspen(ctx, width, height)
      return
    case "neon":
      drawNeon(ctx, width, height)
      return
    case "holiday":
      drawHoliday(ctx, width, height)
      return
    default:
      assertNever(id)
  }
}
