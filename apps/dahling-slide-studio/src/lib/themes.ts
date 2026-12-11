export const MOTIFS = [
  "dahling",
  "signal",
  "electric",
  "botanical",
  "notebook",
  "editorial",
  "paper",
  "swiss",
] as const

export type Motif = (typeof MOTIFS)[number]

export type Theme = {
  id: string
  name: string
  vibe: string
  /** Frontend Slides preset this look is adapted from, or Dahling Pink. */
  source: string
  motif: Motif
  display: string
  body: string
  googleHref: string
  bg: string
  ink: string
  muted: string
  accent: string
  paper: string
  stage: string
}

const font = (families: string) =>
  `https://fonts.googleapis.com/css2?${families}&display=swap`

export const THEMES: readonly Theme[] = [
  {
    id: "dahling",
    name: "Dahling Pink",
    vibe: "Hot pink, black, cream, editorial serif",
    source: "Dahling Pink",
    motif: "dahling",
    display: "Fraunces",
    body: "Outfit",
    googleHref: font(
      "family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,500;1,9..144,700&family=Outfit:wght@400;500;600",
    ),
    bg: "#F4EFE6",
    ink: "#161616",
    muted: "#5c564e",
    accent: "#FF3EA5",
    paper: "#F4EFE6",
    stage: "#0c0c0c",
  },
  {
    id: "bold-signal",
    name: "Bold Signal",
    vibe: "Confident card on a dark field",
    source: "Bold Signal",
    motif: "signal",
    display: "Archivo Black",
    body: "Space Grotesk",
    googleHref: font("family=Archivo+Black&family=Space+Grotesk:wght@400;500"),
    bg: "#1a1a1a",
    ink: "#ffffff",
    muted: "#c8c8c8",
    accent: "#FF5722",
    paper: "#1a1a1a",
    stage: "#111111",
  },
  {
    id: "electric-studio",
    name: "Electric Studio",
    vibe: "Split panel, high contrast",
    source: "Electric Studio",
    motif: "electric",
    display: "Manrope",
    body: "Manrope",
    googleHref: font("family=Manrope:wght@400;700;800"),
    bg: "#ffffff",
    ink: "#0a0a0a",
    muted: "#3a3a3a",
    accent: "#4361ee",
    paper: "#ffffff",
    stage: "#0a0a0a",
  },
  {
    id: "dark-botanical",
    name: "Dark Botanical",
    vibe: "Soft blooms, warm metal, quiet luxury",
    source: "Dark Botanical",
    motif: "botanical",
    display: "Cormorant Garamond",
    body: "IBM Plex Sans",
    googleHref: font(
      "family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,600&family=IBM+Plex+Sans:wght@300;400;500",
    ),
    bg: "#0f0f0f",
    ink: "#e8e4df",
    muted: "#9a9590",
    accent: "#d4a574",
    paper: "#0f0f0f",
    stage: "#0f0f0f",
  },
  {
    id: "notebook-tabs",
    name: "Notebook Tabs",
    vibe: "Cream page, colored tabs, binder holes",
    source: "Notebook Tabs",
    motif: "notebook",
    display: "Bodoni Moda",
    body: "DM Sans",
    googleHref: font(
      "family=Bodoni+Moda:ital,wght@0,400;0,700;1,400;1,700&family=DM+Sans:wght@400;500",
    ),
    bg: "#f8f6f1",
    ink: "#1a1a1a",
    muted: "#5a574f",
    accent: "#e07a9a",
    paper: "#f8f6f1",
    stage: "#2d2d2d",
  },
  {
    id: "vintage-editorial",
    name: "Vintage Editorial",
    vibe: "Cream paper, geometric marks, witty type",
    source: "Vintage Editorial",
    motif: "editorial",
    display: "Fraunces",
    body: "Work Sans",
    googleHref: font(
      "family=Fraunces:ital,opsz,wght@0,9..144,700;1,9..144,500&family=Work+Sans:wght@400;500",
    ),
    bg: "#f5f3ee",
    ink: "#1a1a1a",
    muted: "#555248",
    accent: "#b85c38",
    paper: "#f5f3ee",
    stage: "#2a2724",
  },
  {
    id: "paper-ink",
    name: "Paper & Ink",
    vibe: "Literary, drop caps, a crimson rule",
    source: "Paper & Ink",
    motif: "paper",
    display: "Cormorant Garamond",
    body: "Source Serif 4",
    googleHref: font(
      "family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Source+Serif+4:wght@400;600",
    ),
    bg: "#faf9f7",
    ink: "#1a1a1a",
    muted: "#5c534c",
    accent: "#c41e3a",
    paper: "#faf9f7",
    stage: "#e7e2d8",
  },
  {
    id: "swiss-modern",
    name: "Swiss Modern",
    vibe: "Grid, asymmetry, one red square",
    source: "Swiss Modern",
    motif: "swiss",
    display: "Archivo",
    body: "Nunito",
    googleHref: font("family=Archivo:wght@700;800&family=Nunito:wght@400;700"),
    bg: "#ffffff",
    ink: "#0a0a0a",
    muted: "#444444",
    accent: "#ff3300",
    paper: "#ffffff",
    stage: "#ececec",
  },
]

export function themeById(id: string): Theme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]
}

/** Ink or paper, whichever stays readable on the accent. */
export function onAccent(hex: string): string {
  const raw = hex.replace("#", "")
  if (raw.length !== 6) return "#161616"
  const r = Number.parseInt(raw.slice(0, 2), 16)
  const g = Number.parseInt(raw.slice(2, 4), 16)
  const b = Number.parseInt(raw.slice(4, 6), 16)
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#161616"
  const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return y > 0.62 ? "#161616" : "#fffaf6"
}

export const ACCENT_SWATCHES = ["#FF3EA5", "#FF5722", "#4361ee", "#d4a574", "#c41e3a", "#ff3300", "#111111", "#f4efe6"]
