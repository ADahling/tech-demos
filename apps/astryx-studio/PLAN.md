# Astryx Studio — plan

## Goal

A single-page "theme playground" dashboard that mocks a small internal tool entirely out of
[Astryx](https://github.com/meta/astryx) components, with a live switcher across all 7 Astryx
themes plus light/dark, and a side panel showing the `AGENTS.md` that `astryx init` generated.

## Single-user MVP and explicit outs

One screen, one user, no persistence, no routing, no backend. The data in the table, stats, and
form is static mock data. Theme choice is kept in React state only (not localStorage).

Outs: no real CRUD, no form submission backend, no responsive mobile layout beyond what Astryx
gives for free, no tests beyond a build + typecheck gate, no charts (`@astryxdesign/charts` is
canary-only).

## Stack

- **Bun** — runtime/package manager/script runner (repo rule).
- **Vite + React 19 + TypeScript** via `bun create vite` — Astryx requires React 19; its docs
  include a Vite path with no build plugin (pre-built CSS + typed components).
- **`@astryxdesign/core` 0.7.17** — components and theme system. Latest stable; published
  2026-11-20, which clears the 3-day `minimumReleaseAge` gate (259200 s), so no downgrade was
  needed.
- **All 7 theme packages at 0.7.17** — `@astryxdesign/theme-{neutral,butter,chocolate,matcha,stone,gothic,y2k}`.
- **`@astryxdesign/cli` 0.7.17 (dev, exact)** — `astryx init` (its generated `AGENTS.md` is
  committed and rendered in the side panel), component docs, `doctor`.
- **`@stylexjs/stylex`** — peer dependency of core.
- **No shadcn/ui.** The repo default is shadcn, but the whole point of this demo is "built only
  from Astryx components", so shadcn is intentionally skipped for this app.

## Components used (from Astryx core)

- Shell/layout: `Stack`, `Card`, `Heading`, `Text` (+ app chrome composed from these).
- Stat cards: `Card` + `Text`/`Heading` (and status `Badge`/`Tag` where available).
- Data table: Astryx table components (per `astryx component --list`; `Table` family).
- Form: text input, select, switch/checkbox, `Button` (per CLI docs).
- Dialog: Astryx dialog/modal component.
- Theme switcher: `Theme` provider from `@astryxdesign/core/theme` + the 7 built theme objects,
  plus the documented light/dark color-scheme mechanism (`astryx docs theme`).
- Side panel: Astryx panel/drawer (or `Card`) rendering the generated `AGENTS.md` via Vite
  `?raw` import.

Exact component names are taken from the Astryx CLI docs (`astryx component --list`,
`astryx component <Name>`), not guessed.

## Steps

1. `bunfig.toml` with `[install] minimumReleaseAge = 259200` before any install.
2. Scaffold: `bun create vite` (react-ts, no install), then `bun install`.
3. Add Astryx deps (core, 7 themes, stylex; CLI as exact dev dep) and run `astryx init` for
   real; commit the `AGENTS.md` it generates into this app.
4. Wire CSS imports (fonts → reset → astryx.css → theme.css) and the `Theme` provider.
5. Build the dashboard: header, 4 stat cards, data table, form card, dialog, theme/dark
   switcher, AGENTS.md side panel.
6. Vite `base` from `ASTRYX_STUDIO_BASE` env var (defaults to `/` so local dev is unchanged);
   CI sets `/tech-demos/astryx-studio/`.
7. Verify: `bun run build` produces static `dist/`; serve under the Pages base path and check
   rendering, theme switching, and the console. Run `astryx doctor --built .`.
8. Screenshots + ~45 s video for the PR.

## Risks

- **Beta library** — APIs may differ from the README; mitigated by reading CLI docs for every
  component before use.
- **Gothic is dark-only** — the light/dark toggle must handle a theme without a light scheme
  (the switcher notes this rather than pretending a light gothic exists).
- **Theme CSS size** — importing 7 themes' CSS at once; they're attribute-scoped overrides, so
  correctness is fine, cost is bundle size only. Acceptable for a playground.
- **Release-age gate** — 0.7.17 (2026-11-20) and StyleX 0.19.2 (2026-11-12) are both older than
  3 days, so the gate does not block the latest stable versions.
- **Fonts** — each theme ships its own `fonts.css`; all must be imported or non-neutral themes
  silently fall back to system fonts.

## Deferred

- Charts (canary-only packages), swizzle customization demos, persisting theme choice,
  and the CDN/no-build path — none are needed for the MVP playground.
