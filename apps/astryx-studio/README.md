# Astryx Studio

A single-page "theme playground" dashboard built only from
[Astryx](https://github.com/meta/astryx) components — Meta's open-source design system
(MIT, React 19, currently in beta).

- A mock internal tool: stat cards, a data table (with row-opening edit dialog), and a form.
- A live switcher across all 7 Astryx themes (neutral, butter, chocolate, matcha, stone,
  gothic, y2k) plus light/dark/system color modes. Gothic is dark-only, so its mode is pinned.
- A side panel rendering the `AGENTS.md` that `bunx astryx init` generated (committed verbatim
  in this directory, next to `GEMINI.md` from the same run).

Astryx version: **0.7.17** (latest stable at build time; it cleared the repo's 3-day
`minimumReleaseAge` install gate).

## Run it

```bash
bun install
bun run dev      # http://localhost:5173/
```

## Build

```bash
bun run build    # static site in dist/
```

CI sets `BASE_PATH=/tech-demos/astryx-studio/` so the same build deploys under GitHub Pages;
locally the base stays `/`.

See `PLAN.md` for the plan and trade-offs.
