# Dahling Slide Studio — plan

## Goal

A gorgeous, fully client-side slide studio Alicia Dahling can actually use:
open a finished “Dahling Digital — Website & AI Packages” pitch already on
stage, then edit, restyle, present, and export magazine-style decks and
Instagram carousels without writing code.

## Single-user MVP and explicit outs

One person, one browser, no account, no server, no API key. Images stay in
the tab (resized data URLs in localStorage). Nothing is uploaded.

In scope:

- Opens on the sample client pitch, filling the window like a deck (fixed
  stage scaled to the viewport, the Frontend Slides model), with staggered
  magazine entrance animations.
- Five ready-made decks: client pitch, case study, Dahling Digital Daily
  episode outline, Instagram carousel at 4:5, Instagram carousel at 1:1.
- Eight themes: Dahling Pink (brand) plus Bold Signal, Electric Studio,
  Dark Botanical, Notebook Tabs, Vintage Editorial, Paper & Ink, and Swiss
  Modern — palettes, type, and signature motifs from Frontend Slides’
  `STYLE_PRESETS.md`, translated onto a fixed stage.
- Layouts a non-coder can swap: title, big stat, quote, image + text,
  comparison, list. Click any text to edit. Add, duplicate, reorder, delete
  slides. Drop a local image (resized in-browser, never uploaded). Change
  theme and accent. Autosave to localStorage.
- “Paste an outline” box: a small client-side parser turns headings, bullets,
  `STAT`, quotes, and `LEFT` / `RIGHT` blocks into slides.
- Present mode (arrow keys, space, swipe, fullscreen), download one
  self-contained HTML file (inline CSS/JS, print CSS, attribution comment),
  export every slide as a PNG zip, and print-to-PDF styles.
- Phone and desktop. Static build with `base` from `BASE_PATH`.

Explicit outs: accounts, collaboration, cloud image hosting, AI generation,
custom fonts upload, animation timeline editor, video embed, multi-deck
library beyond the current deck plus the built-in templates.

## Vertical slices

1. **Already beautiful** — stage scaler, theme tokens, six layouts, the
   sample pitch playing in the viewport with reveal animations.
2. **Make it yours** — click-to-edit, slide actions, layout swap, theme and
   accent, local image drop, localStorage autosave, the other four decks.
3. **From a rough outline** — paste box and parser (unit-tested).
4. **Take it to the client** — present mode, HTML download, PNG zip, print CSS.

## Stack

- **Bun** — repo rule; runtime, installer, test runner.
- **Vite + React 19 + TypeScript** (`bunx create-vite`, react-ts) — one
  studio screen, no router or SSR; matches the other demos.
- **Tailwind v4 + shadcn/ui (base-nova, neutral)** — chrome only (toolbar,
  filmstrip controls, dialogs). Slide art is hand-built CSS so it can follow
  the Frontend Slides presets instead of a component library’s look.
- **fontsource** — distinctive preset faces, same-origin so PNG export can
  see them. Exported HTML links the same families from Google Fonts, which
  is how Frontend Slides ships a single file.
- **html-to-image** — rasterize each fixed-size slide to PNG. A tiny
  store-method zip (no extra dependency) bundles them for carousels.
- **No state library** — one `useReducer` deck plus a debounced localStorage
  write.
- **vite `base: process.env.BASE_PATH ?? "/"`** — Pages sets
  `BASE_PATH=/tech-demos/dahling-slide-studio/` and also passes `--base`.

## Components

- `SlideStage` — scales the fixed stage (1920×1080, 1080×1080, or 1080×1350).
- `SlideView` — one layout switch, theme motif layer, contentEditable text.
- `Filmstrip` — live thumbnails, drag reorder, add / duplicate / delete.
- `Dock` — floating present / play / export / outline actions.
- `TuneSheet` — layouts, themes, accent, image, template picker.
- `lib/themes.ts`, `lib/templates.ts`, `lib/parser.ts`, `lib/export-html.ts`,
  `lib/export-png.ts`, `lib/storage.ts`.

## Tests / hooks

`bun test` for the outline parser only. `bun run lint` (oxlint) and `tsc -b`
via the build. No extra git hooks.

## Deferred and why

- AI “write my deck” — needs a key and a server; the outline parser covers
  the no-account path.
- A saved library of many decks — one autosaved deck plus templates is the
  single-user loop.
- Per-slide animation picker — each theme already has a signature entrance;
  a timeline UI is a second product.
- Editable exported HTML — the download is the client-facing deck; editing
  stays in the studio.

## Attribution

Stage model, viewport/print rules, style presets, and reveal animations are
adapted from [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides)
(MIT, © 2025 Zara Zhang). Dahling Pink, the sample copy, and the studio UI
are original. Credit lives in the app footer, the README, and an HTML comment
in every export. No files from that repository are vendored.

## Chrome reference

The floating action dock follows the structure of the
[Cnippet toolbar](https://21st.dev/@cnippet-dev/components/cnippet-toolbar)
and [Ruixen toolbar dock](https://21st.dev/@ruixen.ui/components/toolbar-dock):
one compact bar of related actions over the deck, built with shadcn buttons
and this app’s black / cream / hot-pink chrome rather than those authors’ skins.
