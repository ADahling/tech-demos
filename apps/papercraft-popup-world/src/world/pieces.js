// Original Dahling Dreams cut-outs. The Papercraft kit prints and folds them;
// these outlines and paints are this storybook's, not the countryside example.
import * as P2 from "../vendor/papercraft/lib/paperkit-2d.js"
import { boxFold } from "../vendor/papercraft/lib/paperkit-3d.js"
import { createLife } from "../vendor/papercraft/lib/paper-life.js"

const D = P2.draw2

function fallbackRect(w, h) {
  return P2.shape.roundedRect(w, h, Math.min(w, h) * 0.08)
}

function outline(draw, box, fallback) {
  const pts = P2.fromDrawing(draw, box)
  return pts.length >= 3 ? pts : fallback
}

export function frenchieOutline(kind) {
  return outline((g) => {
    g.fillStyle = "#000"
    D.ell(g, 0.05, 0.78, 0.82, 0.55)
    D.ell(g, 0.12, 1.15, 0.62, 0.42)
    D.ell(g, 0.08, 1.62, 0.7, 0.58)
    D.poly(g, [[-0.48, 1.9], [-1.05, 2.62], [-0.12, 2.05]])
    D.poly(g, [[0.55, 1.9], [1.12, 2.62], [0.22, 2.05]])
    D.rect(g, -0.62, 0, 0.28, 0.58, 0.1)
    D.rect(g, -0.18, 0, 0.26, 0.5, 0.1)
    D.rect(g, 0.28, 0, 0.28, 0.58, 0.1)
    D.rect(g, 0.62, 0, 0.22, 0.42, 0.08)
    if (kind === "turbo") D.ell(g, 0.2, 1.05, 0.16, 0.28)
  }, { w: 3.4, h: 3.3, res: 64, name: "frenchie" }, fallbackRect(1.6, 2.4))
}

export function paintFrenchie(theme, kind) {
  const coat = kind === "cream" ? theme.coatCream : theme.fawn
  return (P) => {
    const { box } = P
    const cx = (box.x0 + box.x1) / 2
    const headY = box.y0 + box.h * 0.62
    P.fill(coat)
    P.felt(0.7)
    if (kind === "brindle") {
      P.marks("stripe", { color: theme.brindle, alpha: 0.85, size: 0.11, angle: -0.6, density: 1.8 })
    }
    P.layer((g) => {
      const y = box.y0 + box.h * 0.78
      g.beginPath()
      g.moveTo(box.x0 + box.w * 0.22, y)
      g.lineTo(box.x0 + box.w * 0.06, box.y1 - box.h * 0.02)
      g.lineTo(box.x0 + box.w * 0.4, y)
      g.closePath()
      g.fill()
      g.beginPath()
      g.moveTo(box.x1 - box.w * 0.22, y)
      g.lineTo(box.x1 - box.w * 0.06, box.y1 - box.h * 0.02)
      g.lineTo(box.x1 - box.w * 0.4, y)
      g.closePath()
      g.fill()
    }, kind === "cream" ? P2.shade(theme.fawn, -0.28) : theme.mask, { lip: 0.35, depth: 0.5 })
    P.layer((g) => {
      g.beginPath()
      g.ellipse(cx + box.w * 0.03, headY - box.h * 0.06, box.w * 0.16, box.h * 0.08, 0.08, 0, Math.PI * 2)
      g.fill()
    }, theme.mask, { lip: 0.25, depth: 0.4 })
    P.draw((g) => {
      const eye = (x) => {
        g.fillStyle = theme.cream
        g.beginPath()
        g.ellipse(x, headY, box.w * 0.045, box.h * 0.032, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = theme.ink
        g.beginPath()
        g.ellipse(x + box.w * 0.008, headY, box.w * 0.018, box.h * 0.02, 0, 0, Math.PI * 2)
        g.fill()
      }
      eye(cx - box.w * 0.08)
      eye(cx + box.w * 0.11)
      g.fillStyle = theme.ink
      g.beginPath()
      g.ellipse(cx + box.w * 0.03, headY - box.h * 0.07, box.w * 0.04, box.h * 0.028, 0, 0, Math.PI * 2)
      g.fill()
      if (kind === "turbo") {
        g.fillStyle = theme.tongue
        g.beginPath()
        g.ellipse(cx + box.w * 0.05, headY - box.h * 0.16, box.w * 0.07, box.h * 0.09, 0.25, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = theme.pink
      g.fillRect(cx - box.w * 0.2, box.y0 + box.h * 0.42, box.w * 0.42, box.h * 0.04)
      g.fillStyle = theme.flowerGold
      g.beginPath()
      g.arc(cx + box.w * 0.02, box.y0 + box.h * 0.44, box.w * 0.028, 0, Math.PI * 2)
      g.fill()
    })
    P.innerShade(theme.ink, { alpha: 0.2, blurPx: 8 })
  }
}

const FRENCHIES = {}

export function placeFrenchie(H, theme, kind, x, z, scale = 1) {
  if (!FRENCHIES[kind]) FRENCHIES[kind] = frenchieOutline(kind)
  return H.popup(FRENCHIES[kind], paintFrenchie(theme, kind), {
    x, z, scale, sway: 0.12, effects: 1, level: false,
  })
}

const PINE_A = [[-0.16, 0], [0.16, 0], [0.22, 0.5], [0.86, 0.66], [0.14, 1.32], [0.68, 1.46], [0.08, 2.02], [0.46, 2.14], [0, 2.78], [-0.46, 2.14], [-0.08, 2.02], [-0.68, 1.46], [-0.14, 1.32], [-0.86, 0.66], [-0.22, 0.5]]
const PINE_B = [[-0.14, 0], [0.14, 0], [0.18, 0.42], [0.7, 0.55], [0.1, 1.15], [0.55, 1.28], [0.05, 1.82], [0.36, 1.92], [0, 2.45], [-0.36, 1.92], [-0.05, 1.82], [-0.55, 1.28], [-0.1, 1.15], [-0.7, 0.55], [-0.18, 0.42]]
const PINE_C = [[-0.18, 0], [0.18, 0], [0.24, 0.55], [1.0, 0.72], [0.16, 1.5], [0.78, 1.64], [0.1, 2.25], [0.52, 2.38], [0, 3.15], [-0.52, 2.38], [-0.1, 2.25], [-0.78, 1.64], [-0.16, 1.5], [-1.0, 0.72], [-0.24, 0.55]]

function paintPine(theme) {
  return (P) => {
    const { box } = P
    const cx = (box.x0 + box.x1) / 2
    P.fill(theme.pine)
    P.felt(0.85)
    P.layer((g) => {
      g.fillRect(cx - box.w * 0.06, box.y0, box.w * 0.12, box.h * 0.22)
    }, theme.trunk, { lip: 0.4, depth: 0.45 })
    P.layer((g) => {
      const cap = (y, hw) => {
        g.beginPath()
        g.moveTo(cx, y + box.h * 0.08)
        g.lineTo(cx + hw, y - box.h * 0.02)
        g.lineTo(cx - hw, y - box.h * 0.02)
        g.closePath()
        g.fill()
      }
      cap(box.y1 - box.h * 0.02, box.w * 0.16)
      cap(box.y0 + box.h * 0.72, box.w * 0.22)
      cap(box.y0 + box.h * 0.48, box.w * 0.28)
    }, theme.pineSnow, { lip: 0.45, depth: 0.4, rim: 0.35 })
    P.innerShade(theme.pineDeep, { alpha: 0.35, blurPx: 8 })
  }
}

export function pinePrints(H, theme) {
  const paint = paintPine(theme)
  return [PINE_A, PINE_B, PINE_C].map((pts) => ({
    pts,
    materials: H.printed(pts, paint, { res: 0.72, cross: true }),
  }))
}

export function placePine(H, prints, i, x, z, scale) {
  const p = prints[i % prints.length]
  return H.popup(p.pts, null, {
    x, z, materials: p.materials, cross: true, scale, sway: 0.4, res: 0.72,
  })
}

export function treeOutline() {
  const r = P2.rng(8)
  return P2.shape.radial(r, {
    cy: 2.15, rx: 1.25, ry: 1.05, lobes: 8, depth: 0.18, stalk: { w: 0.22, base: 0 },
  })
}

function paintTree(theme) {
  return (P) => {
    const { box } = P
    const cx = (box.x0 + box.x1) / 2
    P.fill(theme.leaf)
    P.felt(0.8)
    P.layer((g) => {
      g.fillRect(cx - box.w * 0.045, box.y0, box.w * 0.09, box.h * 0.42)
    }, theme.trunk, { lip: 0.35 })
    P.marks("dab", { color: theme.grassDeep, alpha: 0.35, size: 0.08, density: 0.7 })
    P.innerShade(theme.grassDeep, { alpha: 0.28, blurPx: 8 })
  }
}

export function treePrints(H, theme) {
  const pts = treeOutline()
  return { pts, materials: H.printed(pts, paintTree(theme), { res: 0.7, cross: true }) }
}

export function placeTree(H, print, x, z, scale) {
  return H.popup(print.pts, null, {
    x, z, materials: print.materials, cross: true, scale, sway: 0.35, res: 0.7,
  })
}

function paintHill(body, snow) {
  return (P) => {
    const { box } = P
    P.fill(body)
    P.felt(0.65)
    P.layer((g) => {
      g.beginPath()
      g.moveTo(box.x0, box.y0 + box.h * 0.58)
      g.quadraticCurveTo((box.x0 + box.x1) / 2, box.y0 + box.h * 0.46, box.x1, box.y0 + box.h * 0.64)
      g.lineTo(box.x1, box.y1)
      g.lineTo(box.x0, box.y1)
      g.closePath()
      g.fill()
    }, snow, { lip: 0.4, depth: 0.35, rim: 0.3 })
    P.innerShade(P2.shade(body, -0.4), { alpha: 0.25, blurPx: 10 })
  }
}

export function placeMountains(H, theme, x, z, seed) {
  const r = P2.rng(seed)
  const layers = [
    { pts: P2.shape.hill(r, { w: 18, h: 6.4, bumps: 3 }), paint: paintHill(theme.mountainFar, theme.mountainSnow), d: 0 },
    { pts: P2.shape.hill(r, { w: 14, h: 5.1, bumps: 4 }), paint: paintHill(theme.mountain, theme.mountainSnow), d: 1.6 },
    { pts: P2.shape.hill(r, { w: 10, h: 3.6, bumps: 3 }), paint: paintHill(theme.mountain, theme.mountainSnow), d: 3.0, scale: 0.96 },
  ]
  return H.stack(x, z, layers, { sway: 0.05, res: 0.5, effects: 0 })
}

function paintDrift(theme) {
  return (P) => {
    P.fill(theme.drift)
    P.felt(0.4)
    P.innerShade(theme.snowShade, { alpha: 0.35, blurPx: 8 })
  }
}

export function placeDrift(H, theme, x, z, scale) {
  const r = P2.rng(Math.round((x + 20) * 3 + z))
  const pts = P2.shape.mound(r, { w: 2.6, h: 0.55, lobes: 5, depth: 0.16 })
  return H.popup(pts, paintDrift(theme), { x, z, scale, cross: "quarter", angle: 112, res: 0.6, sway: 0.04 })
}

function paintCabinFront(theme) {
  return (P) => {
    const { box } = P
    const cx = (box.x0 + box.x1) / 2
    P.fill(theme.wall)
    P.felt(0.45)
    P.marks("stripe", { color: P2.rgba(theme.trunk, 0.22), size: 0.035, density: 0.9, angle: 0 })
    P.layer((g) => {
      const dw = box.w * 0.22
      g.fillRect(cx - dw / 2, box.y0, dw, box.h * 0.52)
    }, theme.door, { lip: 0.35, depth: 0.4 })
    P.draw((g) => {
      g.fillStyle = theme.window
      const ww = box.w * 0.16
      const wh = box.h * 0.2
      g.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.5, ww, wh)
      g.fillRect(box.x1 - box.w * 0.12 - ww, box.y0 + box.h * 0.5, ww, wh)
    })
  }
}

function paintCabinSide(theme) {
  return (P) => {
    P.fill(theme.wall)
    P.felt(0.4)
    P.marks("stripe", { color: P2.rgba(theme.trunk, 0.18), size: 0.04, density: 0.7, angle: 0 })
  }
}

function paintRoof(theme) {
  return (P) => {
    const { box } = P
    P.fill(theme.roof)
    P.felt(0.35)
    P.layer((g) => {
      g.fillRect(box.x0, box.y1 - box.h * 0.16, box.w, box.h * 0.16)
    }, theme.snow, { lip: 0.25, depth: 0.3 })
  }
}

export function placeCabin(H, theme, x, z, yaw) {
  const node = boxFold({
    w: 4.2,
    d: 3.2,
    wallH: 2.15,
    roofH: 1.25,
    overhang: 0.28,
    paper: H.paper,
    seed: 4,
    paints: { front: paintCabinFront(theme), gable: paintCabinSide(theme), roof: paintRoof(theme) },
    print: { pxPerUnit: 28, effects: 1 },
  })
  return H.popup(null, null, { node, x, z, yaw, height: 3.5, level: true, solid: 1.5 })
}

export function carSideOutline() {
  return outline((g) => {
    g.fillStyle = "#000"
    // Side of a 911: long nose, cabin set back, a small ducktail, wheels overlapping the body.
    D.poly(g, [
      [-2.25, 0.4], [-2.15, 0.62], [-1.55, 0.7], [-0.45, 0.78],
      [-0.05, 1.22], [0.62, 1.3], [1.05, 1.02], [1.45, 0.8],
      [1.9, 0.78], [2.2, 0.98], [2.22, 0.68], [2.0, 0.4],
      [1.5, 0.3], [-1.75, 0.3],
    ])
    D.ell(g, -1.25, 0.38, 0.4, 0.4)
    D.ell(g, 1.2, 0.38, 0.4, 0.4)
  }, { w: 5.1, h: 2.1, res: 70, name: "911" }, fallbackRect(3.4, 1.3))
}

function paintCarSide(theme) {
  return (P) => {
    const { box } = P
    P.fill(theme.pink)
    P.felt(0.35)
    P.layer((g) => {
      g.fillRect(box.x0 + box.w * 0.38, box.y0 + box.h * 0.48, box.w * 0.28, box.h * 0.28)
    }, theme.ink, { lip: 0.2, depth: 0.35 })
    P.draw((g) => {
      g.fillStyle = theme.ink
      const cy = box.y0 + box.h * 0.22
      const rad = box.h * 0.16
      for (const u of [0.28, 0.74]) {
        g.beginPath()
        g.arc(box.x0 + box.w * u, cy, rad, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = theme.cream
        g.beginPath()
        g.arc(box.x0 + box.w * u, cy, rad * 0.4, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = theme.ink
      }
    })
  }
}

export function placePorscheCard(H, theme, x, z, scale) {
  return H.popup(carSideOutline(), paintCarSide(theme), { x, z, scale, effects: 1, sway: 0.05 })
}

// The print context flips Y, and fillText under that transform drops and spreads glyphs.
// Rasterize the line upright, then stamp the bitmap so the top of the type stays up.
function stampLabel(g, text, cx, cy, maxW, maxH, color) {
  const scratch = document.createElement("canvas")
  const size = 96
  const font = `italic ${size}px "Instrument Serif", Georgia, serif`
  const measure = scratch.getContext("2d")
  measure.font = font
  const width = Math.ceil(measure.measureText(text).width + 20)
  scratch.width = Math.max(8, width)
  scratch.height = Math.ceil(size * 1.35)
  const pen = scratch.getContext("2d")
  pen.font = font
  pen.fillStyle = color
  pen.textAlign = "center"
  pen.textBaseline = "middle"
  pen.fillText(text, scratch.width / 2, scratch.height / 2)
  const aspect = scratch.width / scratch.height
  let h = maxH
  let w = h * aspect
  if (w > maxW) {
    w = maxW
    h = w / aspect
  }
  g.save()
  g.translate(cx - w / 2, cy + h / 2)
  g.scale(w / scratch.width, -h / scratch.height)
  g.drawImage(scratch, 0, 0)
  g.restore()
}

function paintBanner(theme, text) {
  return (P) => {
    const { box } = P
    P.fill(theme.banner)
    P.felt(0.4)
    P.draw((g) => {
      g.strokeStyle = theme.bannerEdge
      g.lineWidth = 0.045
      g.strokeRect(box.x0 + 0.12, box.y0 + 0.12, box.w - 0.24, box.h - 0.24)
      stampLabel(
        g,
        text,
        (box.x0 + box.x1) / 2,
        (box.y0 + box.y1) / 2,
        box.w * 0.88,
        box.h * 0.62,
        theme.bannerInk,
      )
    })
  }
}

export function bannerController(H, theme, text, at) {
  const pts = P2.shape.roundedRect(7.2, 1.55, 0.16)
  const opts = { x: at.x, z: at.z, yaw: at.yaw ?? 0.15, scale: 1, level: true, effects: 1, res: 1.2 }
  let handle = H.popup(pts, paintBanner(theme, text), opts)
  return {
    retitle(next) {
      H.drop(handle)
      handle = H.popup(pts, paintBanner(theme, next), opts)
      handle.reset(1)
    },
  }
}

function paintSign(theme, word) {
  return (P) => {
    const { box } = P
    P.fill(theme.cream)
    P.felt(0.4)
    P.layer((g) => {
      g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.52, box.w * 0.84, box.h * 0.36)
    }, theme.pink, { lip: 0.3, depth: 0.4 })
    P.draw((g) => {
      g.fillStyle = theme.trunk
      g.fillRect((box.x0 + box.x1) / 2 - 0.06, box.y0, 0.12, box.h * 0.62)
      stampLabel(
        g,
        word,
        (box.x0 + box.x1) / 2,
        box.y0 + box.h * 0.71,
        box.w * 0.78,
        box.h * 0.22,
        theme.bannerInk,
      )
    })
  }
}

export function placeSign(H, theme, word, x, z) {
  const pts = P2.shape.roundedRect(1.35, 2.05, 0.06)
  return H.popup(pts, paintSign(theme, word), { x, z, scale: 0.9, effects: 1, sway: 0.06 })
}

function paintFlower(theme, gold) {
  return (P) => {
    const { box } = P
    const cx = (box.x0 + box.x1) / 2
    const cy = box.y0 + box.h * 0.72
    P.fill(theme.leaf)
    P.felt(0.5)
    P.layer((g) => {
      g.beginPath()
      g.arc(cx, cy, Math.min(box.w, box.h) * 0.28, 0, Math.PI * 2)
      g.fill()
    }, gold ? theme.flowerGold : theme.flower, { lip: 0.5, rim: 0.35 })
    P.draw((g) => {
      g.fillStyle = theme.cream
      g.beginPath()
      g.arc(cx, cy, Math.min(box.w, box.h) * 0.08, 0, Math.PI * 2)
      g.fill()
    })
  }
}

export function placeFlower(H, theme, x, z, scale, gold) {
  const r = P2.rng(Math.round(x * 9 + z * 4 + 3))
  const pts = P2.shape.radial(r, {
    cy: 0.7, rx: 0.42, ry: 0.38, lobes: 6, depth: 0.32, stalk: { w: 0.07, base: 0 },
  })
  return H.popup(pts, paintFlower(theme, gold), { x, z, scale, sway: 0.4, res: 0.75 })
}

export function benchOutline() {
  return outline((g) => {
    g.fillStyle = "#000"
    D.rect(g, -1.2, 0, 0.16, 0.55, 0.04)
    D.rect(g, 1.04, 0, 0.16, 0.55, 0.04)
    D.rect(g, -1.3, 0.42, 2.6, 0.28, 0.06)
    D.rect(g, -1.22, 0.62, 2.44, 0.78, 0.08)
  }, { w: 3.1, h: 1.8, res: 56, name: "bench" }, fallbackRect(2.4, 1.2))
}

function paintBench(theme) {
  return (P) => {
    P.fill(theme.trunk)
    P.felt(0.45)
    P.marks("stripe", { color: P2.shade(theme.trunk, -0.25), alpha: 0.45, size: 0.06, angle: 0, density: 0.8 })
  }
}

export function placeBench(H, theme, x, z) {
  return H.popup(benchOutline(), paintBench(theme), { x, z, scale: 1, effects: 1, yaw: 0.2 })
}

export function addSnow(H, count) {
  const life = createLife({
    scene: H.scene,
    camera: H.camera,
    heroHeight: H.heroHeight,
    seed: 9,
    wind: [0.35, 0.12],
    box: { w: 26, d: 22, h: 8 },
  })
  life.fallers({
    count,
    cut: "flake",
    colors: ["#d5e2f2", "#f7fbff", "#fffaf3"],
    size: [0.12, 0.22],
    fall: [0.28, 0.6],
    sway: 0.85,
    tumble: 0.35,
  })
  H.onStep((_t, dt) => life.update(dt, H.target))
  H.onRestart(() => life.reset(H.target))
}

export function addButterflies(H, theme) {
  const life = createLife({
    scene: H.scene,
    camera: H.camera,
    heroHeight: H.heroHeight,
    seed: 4,
    wind: [0.2, 0.05],
    box: { w: 16, d: 14, h: 4 },
  })
  life.flyers({
    count: 7,
    colors: [theme.flower, theme.cream, theme.flowerGold],
    size: 0.16,
    height: [0.35, 1.1],
    roam: 1.4,
    flap: 9,
  })
  H.onStep((_t, dt) => life.update(dt, H.target))
  H.onRestart(() => life.reset(H.target))
}
