# Dahling Slide Studio

A browser studio for magazine-style client pitches and Instagram carousels. It opens on a finished sample deck — **Dahling Digital — Website & AI Packages** — and lets a non-coder rewrite every line, swap the look, present it, and take it with them.

Built for Alicia Dahling (Dahling Digital: websites and AI consulting, Dahling Digital Daily on YouTube, Frenchies on Instagram). Hot pink, black, cream, and an italic serif.

## What you can do

- **Start from a deck**, not a blank page. Client pitch, case study, Dahling Digital Daily episode outline, and Instagram carousels at 4:5 and 1:1.
- **Change the look.** Dahling Pink, plus Bold Signal, Electric Studio, Dark Botanical, Notebook Tabs, Vintage Editorial, Paper & Ink, and Swiss Modern — the preset voices from Frontend Slides. Accent color is a swatch or any hex.
- **Edit by clicking.** Titles, kickers, quotes, stats, list points, and comparison columns. Add, duplicate, reorder, and delete slides. Swap a slide's layout (title, big number, quote, photo and words, comparison, list).
- **Drop a photo.** It is resized in the browser and stored only on this device. Nothing is uploaded.
- **Paste an outline.** Plain lines, `#` titles, `---` breaks, `STAT`, `>`, and `LEFT` / `RIGHT` become slides. The parser runs in the browser. No API key.
- **Present.** Arrow keys, swipe, and fullscreen. Playback walks the deck until you take over.
- **Take it to the client.** Download one self-contained HTML file, export every slide as a PNG (zipped, sized for the carousel), or print to PDF.

Everything autosaves in `localStorage` on this browser.

## Run it

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # static dist/ (honors BASE_PATH for GitHub Pages)
bun test         # outline parser and the zip writer
```

GitHub Pages builds with `BASE_PATH=/tech-demos/dahling-slide-studio/`.

## Attribution

Stage proportions, style presets, reveal motion (`cubic-bezier(0.16, 1, 0.3, 1)`), and the single-file HTML shape are adapted from [Frontend Slides](https://github.com/zarazhangrui/frontend-slides) by Zara Zhang (MIT, © 2025). No files from that repository are copied into this app. The Dahling Pink theme, the studio, and the sample copy are original. Exported HTML files carry the same credit.

The sample pitch, the Atelier Lumen case study, and the quote are invented placeholders — not real prices, results, or testimonials.
