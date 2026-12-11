# Ask Dahling

A generative-UI chat demo built on
[OpenUI](https://github.com/thesysdev/openui) — ask a question and the answer
streams in token by token as **live, working UI** instead of prose: the real
OpenUI Lang streaming parser and React renderer (`@openuidev/react-lang` +
the full `openuiLibrary` from `@openuidev/react-ui`) build charts, tables,
forms and checklists as the tokens arrive.

Tailored for one very specific user: Alicia Dahling — agency founder
(Dahling Digital), YouTuber (Dahling Digital Daily), and owner of three
French Bulldogs with their own Instagram.

## What it does

- **Six preset prompts** stream hand-crafted, parser-validated OpenUI Lang —
  no API key needed:
  - *Quote form for a new website client* — a working intake form whose
    estimate recalculates live via reactive `$variables` and arithmetic
    (package + add-ons + 25% rush fee).
  - *Plan this week's Frenchie Instagram content* — a seven-day content
    grid, engagement-by-time bar chart, and a shot-list checklist.
  - *YouTube episode planner* — outline steps, title options with a CTR
    chart, and a pre-publish checklist, in tabs.
  - *Compare 3 laptops for video editing* — product cards, a full spec
    table, radar + price charts, and a verdict.
  - *Monthly client invoice tracker* — `@Sum`/`@Count`/`@Filter` KPIs, a
    paid/sent/overdue donut, and a table you re-sort live with `@Sort`
    bound to a `$sortBy` select.
  - *Trip packing checklist for Aspen* — a weather line chart and four
    checklists that remember their ticks.
- **Interactive outputs actually work** — forms compute totals, checklists
  check off, tables re-sort. Component state persists per answer in
  localStorage (close the tab, your ticks survive).
- **Buttons talk back** — `@ToAssistant` actions inside answers (e.g.
  "Draft client email") trigger canned follow-up responses.
- **Raw-Lang toggle** on every answer shows the OpenUI Lang source,
  syntax-highlighted, beside the rendered UI.
- **Export** any answer: copy as text, copy the Lang, download PNG
  (html-to-image), download CSV where there's a table.
- **Optional live mode** — paste any OpenAI-compatible API key in Settings
  (stored only in localStorage, called directly from the browser; no server)
  and free-text prompts are generated live using the system prompt OpenUI
  builds from the allowed component library.

## Stack

- Bun + Vite + React 19 + TypeScript, fully client-side static build
- `@openuidev/react-lang` 1.3 + `@openuidev/react-ui` 0.20 (renderer,
  component library, prompt generation, theming)
- Tailwind v4 + shadcn/ui for the app chrome
- Playfair Display + Inter, hot-pink `#FF3EA5` on black/cream, dark default

## Run it

```bash
bun install
bun run dev            # http://localhost:5173
bun run build          # static dist/ (honors BASE_PATH for GitHub Pages)
bun run check:presets  # parse every canned OpenUI Lang program against the installed library
```

## Notes

- The canned programs are validated by `scripts/validate-presets.ts` against
  the installed library's JSON schema, so they can't silently drift from the
  renderer.
- In demo mode (no key), free-text prompts fall back to a menu card built in
  OpenUI Lang; keyword matches route to the closest preset.
- Live mode requires an endpoint that allows browser CORS requests
  (OpenAI's API does).
