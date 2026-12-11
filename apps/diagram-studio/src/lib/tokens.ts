// Semantic skin tokens adapted from cathrynlavery/diagram-design (MIT),
// references/style-guide.md. The semantic roles, inversion rule, and the
// "darken the accent until it clears 4.5:1 as text" behavior are theirs;
// the hot-pink default is ours.

export type Mode = "light" | "dark"
export type FontPairId = "editorial" | "classic" | "system"

export interface Brand {
  accent: string
  mode: Mode
  dots: boolean
  fontPair: FontPairId
}

export const DEFAULT_BRAND: Brand = {
  accent: "#FF3EA5",
  mode: "light",
  dots: true,
  fontPair: "editorial",
}

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: "Hot pink", hex: "#FF3EA5" },
  { name: "Burnt tangerine", hex: "#bf4520" },
  { name: "Link blue", hex: "#2e5aa8" },
  { name: "Forest", hex: "#2f7d4f" },
  { name: "Violet", hex: "#7048c6" },
  { name: "Jet", hex: "#2d3142" },
]

export interface FontPair {
  id: FontPairId
  name: string
  serif: string
  sans: string
  mono: string
  /** Google Fonts stylesheet for standalone exports; undefined = no network. */
  googleHref?: string
}

export const FONT_PAIRS: FontPair[] = [
  {
    id: "editorial",
    name: "Editorial (Instrument Serif + Geist)",
    serif: "'Instrument Serif', 'Noto Serif', serif",
    sans: "'Geist', system-ui, sans-serif",
    mono: "'Geist Mono', ui-monospace, monospace",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap",
  },
  {
    id: "classic",
    name: "Classic (Playfair + Inter)",
    serif: "'Playfair Display', serif",
    sans: "'Inter', system-ui, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, monospace",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Playfair+Display:ital@0;1&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap",
  },
  {
    id: "system",
    name: "System (no webfonts)",
    serif: "Georgia, 'Times New Roman', serif",
    sans: "system-ui, sans-serif",
    mono: "ui-monospace, 'SF Mono', monospace",
  },
]

export function fontPairById(id: FontPairId): FontPair {
  return FONT_PAIRS.find((p) => p.id === id) ?? FONT_PAIRS[0]
}

/** Every color a renderer may use, resolved for one mode. */
export interface Skin {
  mode: Mode
  paper: string
  paper2: string
  ink: string
  inkStrong: string
  muted: string
  soft: string
  rule: string
  ruleSolid: string
  accent: string
  accentTint: string
  link: string
  /** `backend` node fill — white in light, a lifted paper in dark. */
  nodeFill: string
  /** ink at low alpha helpers */
  inkFaint: (alpha: number) => string
  dots: boolean
  serif: string
  sans: string
  mono: string
  googleHref?: string
}

// ---- color math -----------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  const v =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h
  const n = parseInt(v, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  const c = (x: number) =>
    Math.max(0, Math.min(255, Math.round(x)))
      .toString(16)
      .padStart(2, "0")
  return `#${c(r)}${c(g)}${c(b)}`
}

function luminance([r, g, b]: [number, number, number]): number {
  const f = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(hexToRgb(a))
  const lb = luminance(hexToRgb(b))
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

function mix(a: string, b: string, t: number): string {
  const ra = hexToRgb(a)
  const rb = hexToRgb(b)
  return rgbToHex([
    ra[0] + (rb[0] - ra[0]) * t,
    ra[1] + (rb[1] - ra[1]) * t,
    ra[2] + (rb[2] - ra[2]) * t,
  ])
}

/**
 * The style guide's contrast contract: an accent used as text must clear
 * 4.5:1 against paper. Nudge it toward black (light mode) or white (dark
 * mode) until it does — same move the skill makes for its own tangerine.
 */
export function ensureContrast(accent: string, paper: string, darkMode: boolean): string {
  let out = accent
  const toward = darkMode ? "#ffffff" : "#000000"
  for (let i = 0; i < 40 && contrastRatio(out, paper) < 4.5; i++) {
    out = mix(out, toward, 0.06)
  }
  return out
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

// ---- skins ----------------------------------------------------------------

const LIGHT = {
  paper: "#f5f5f5",
  paper2: "#ececec",
  ink: "#2d3142",
  muted: "#4f5d75",
  soft: "#5a6580",
  ruleSolid: "#bfc0c0",
  link: "#2e5aa8",
}

const DARK = {
  paper: "#2d3142",
  paper2: "#393e53",
  ink: "#f5f5f5",
  muted: "#bfc0c0",
  soft: "#949eb2",
  ruleSolid: "rgba(191,192,192,0.25)",
  link: "#739fdf",
}

export function makeSkin(brand: Brand): Skin {
  const dark = brand.mode === "dark"
  const base = dark ? DARK : LIGHT
  const pair = fontPairById(brand.fontPair)
  const accent = ensureContrast(brand.accent, base.paper, dark)
  const inkRgb = hexToRgb(dark ? "#f5f5f5" : "#2d3142")
  const inkFaint = (a: number) => `rgba(${inkRgb[0]},${inkRgb[1]},${inkRgb[2]},${a})`
  return {
    mode: brand.mode,
    paper: base.paper,
    paper2: base.paper2,
    ink: base.ink,
    inkStrong: "#111111",
    muted: base.muted,
    soft: base.soft,
    rule: inkFaint(0.12),
    ruleSolid: base.ruleSolid,
    accent,
    accentTint: alpha(accent, dark ? 0.12 : 0.08),
    link: base.link,
    nodeFill: dark ? "#353a4e" : "#ffffff",
    inkFaint,
    dots: brand.dots,
    serif: pair.serif,
    sans: pair.sans,
    mono: pair.mono,
    googleHref: pair.googleHref,
  }
}
