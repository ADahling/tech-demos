# Diagram Studio

A playful one-page playground for the visual language of
[Diagram Design](https://github.com/cathrynlavery/diagram-design) — Cathryn
Lavery's agent skill that turns plain-language requests into clean,
editorial-style diagrams as one self-contained HTML + SVG file (54 types, no
shadows, brand colors and fonts).

This demo reimplements seven of those diagram types as live, editable SVG
renderers, faithful to the skill's style guide:

- **Architecture** — role-treated boxes (focal / service / store / external),
  orthogonal arrows with mono label chips, legend strip.
- **Quadrant 2×2** — impact × effort and friends, one focal dot.
- **Sequence** — actor boxes, dashed lifelines, call / primary / return messages.
- **Timeline** — baseline with alternating events, accent majors.
- **Flowchart** — start oval, decision diamonds with NO-branch exits.
- **Org / tree** — tidy top-down hierarchy.
- **Steps** — numbered stages with ghost numerals.

## What you can do

- **Edit everything** in the Content tab (labels, sublabels, roles, sliders,
  switches) — the diagram redraws live.
- **Plain words**: type `timeline: 2019 idea, 2021 prototype, 2024 launch!`
  (or `arch:`, `flow:`, `seq:`, `quadrant:`, `org:`, `steps:`) and a tiny
  client-side parser fills the editor. No API key, no server.
- **Brand it**: accent color (default hot pink `#FF3EA5`; the app nudges any
  accent until it clears the skill's 4.5:1 contrast contract on paper), three
  font pairings, light/dark skins (dark follows the skill's inversion rule),
  dotted paper on/off.
- **Download** the result as `.svg` or a single `.html` file shaped like the
  skill's own output (eyebrow, serif title, inline SVG).

## Run it

```bash
bun install
bun run dev     # http://localhost:5173
bun run build   # static dist/ (honors BASE_PATH for GitHub Pages)
bun test        # plain-words parser tests
```

## Attribution

Visual style — tokens, typography ramp, node treatments, dot grid, legend
strips, and the export HTML template shape — is adapted from
[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)
(MIT License, © 2025 Cathryn Lavery). The hot-pink default skin and all code
in this app are original to this demo; no files from that repository are
vendored. Exported files carry an attribution comment.
