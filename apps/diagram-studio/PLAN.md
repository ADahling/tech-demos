# Diagram Studio — plan

## Goal

A playful one-page static playground that shows off the visual language of
[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design):
pick a diagram type, edit its content in a side panel (or type a plain-words
description), and watch an editorial-style SVG redraw live — then download it
as SVG or a self-contained HTML file, exactly like the skill produces.

## Single-user MVP and explicit outs

One user, one browser tab, fully client-side. No accounts, no persistence
beyond the session, no server, no API keys, no LLM.

In scope:

- Seven diagram types: **architecture, quadrant (2×2), sequence, timeline,
  flowchart, org chart (tree), steps** — each a faithful hand-built SVG
  renderer in the Diagram Design idiom (paper + optional dot grid, Instrument
  Serif title, Geist labels, Geist Mono eyebrows/sublabels, one accent, no
  shadows, 4px grid, legend strip).
- Structured editors per type (nodes, edges, quadrant items, timeline events,
  messages, tree rows) with live redraw.
- A "plain words" box with a tiny client-side parser per type
  (`timeline: idea, prototype, launch`, `flow: a -> b? yes: c / no: d`, …)
  that fills the structured editor. Good presets ship so first load looks great.
- Brand controls: accent color (default hot pink `#FF3EA5`), paper/ink
  neutrals derived automatically, font pairing picker, light/dark toggle,
  dot-grid toggle. Dark skin follows the skill's inversion rule (accent
  hue-shifts lighter).
- Downloads: `.svg` and a self-contained `.html` built from the skill's
  template shape (eyebrow + serif H1 + inline SVG + Google Fonts link), with
  MIT attribution comment to cathrynlavery/diagram-design.

Explicit outs: the other ~47 diagram types, free-form canvas dragging,
Mermaid/PlantUML import, PNG export (needs rasterization), animation,
multi-diagram documents, URL sharing, mobile editing layout.

## Vertical slices

1. **Looks great on load** — app shell (sidebar of types, canvas, right
   panel), tokens module, timeline + quadrant renderers fed by presets.
2. **Edit everything** — structured editors wired to a reducer; all seven
   renderers done.
3. **Plain words** — parser per type + example chips; parse errors shown
   inline, never crash.
4. **Make it yours** — brand color/font/dark/dots controls flowing into the
   token set used by every renderer.
5. **Take it home** — SVG + self-contained HTML download from the live DOM.

## Stack

- **Bun** — repo rule; runtime, installer, script runner.
- **Vite + React 19 + TypeScript** (`bun create vite`, react-ts) — one-screen
  utility, no routing/SSR needed; matches plannotator-playground.
- **Tailwind v4 + shadcn/ui (base-nova, neutral)** — repo rule; sidebar,
  tabs, inputs, selects, switches from the registry.
- **Hand-written SVG renderers** — the entire point of the demo is the
  Diagram Design visual spec; a chart library would fight it. Layout math is
  simple (rows/columns on a 4px grid) since content is small.
- **No state library** — one `useReducer` document + a brand/theme context.
- **vite.config `base: process.env.BASE_PATH ?? "/"`** — honors the Pages
  workflow's `BASE_PATH=/tech-demos/diagram-studio/` (it also passes
  `--base`, which wins; both agree).

## Tests / hooks

`bun run lint` (oxlint) and `tsc -b` via the build. Unit tests only for the
plain-words parsers (critical logic, pure functions) via `bun test`.

## Deferred and why

- PNG export — needs canvas rasterization + font loading races; SVG/HTML
  covers the skill's story.
- Draggable quadrant items — mouse math + collision for marginal demo value;
  sliders communicate the same thing.
- The remaining diagram types — each is a renderer + editor + parser; seven
  already proves the system.

## Attribution

Visual style, tokens, and the export HTML template shape are adapted from
cathrynlavery/diagram-design (MIT). Attribution kept in `src/lib/tokens.ts`,
the exported HTML comment, and the app footer.
