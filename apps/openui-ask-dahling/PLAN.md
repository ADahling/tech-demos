# Ask Dahling — plan

## Goal

A flashy, genuinely useful generative-UI chat demo where Alicia asks a question
and the answer streams in as live, interactive UI (charts, tables, forms,
checklists) rendered by the real OpenUI renderer — working out of the box with
canned OpenUI Lang responses and optionally live with her own API key.

## Single-user MVP

Built for one user: Alicia Dahling (agency founder, YouTuber, Frenchie mom).

In scope:

- Chat-style prompt bar; responses stream token by token into the OpenUI
  renderer (`@openuidev/react-lang` `Renderer` + `openuiLibrary` from
  `@openuidev/react-ui`).
- 6+ preset prompts with hand-written, parser-validated OpenUI Lang responses
  tailored to her life (client quote form, Frenchie IG content week, YouTube
  episode planner, laptop comparison, invoice tracker, Aspen packing list).
- Toggle to reveal the raw OpenUI Lang beside the rendered UI.
- Interactive outputs actually work: forms compute totals, checklists check
  off, tables render sortable data; component state (checkboxes, form fields)
  persists per message in localStorage via the renderer's `onStateUpdate` /
  `initialState`.
- Copy as text / download CSV for table-like results; download PNG of a
  rendered answer (html-to-image).
- Settings drawer: paste an OpenAI-compatible API key (+ base URL + model),
  stored only in localStorage, called directly from the browser with the
  system prompt generated from the allowed component library
  (`openuiLibrary.prompt(openuiPromptOptions)`). Clear "key stays on this
  device" warning. App is fully functional without a key.
- Brand: hot pink `#FF3EA5` accent, black/cream, elegant serif headings
  (Playfair Display), dark mode default with a light toggle.
- Fully client-side static Vite build that works under
  `BASE_PATH=/tech-demos/openui-ask-dahling/`.

Explicit outs:

- No backend, no proxy, no key ever leaves the browser.
- No thread history / multi-conversation sidebar (one scrolling session;
  message state persists, transcript does not need to survive reload beyond
  state of preset answers).
- No streaming from presets via network — fake token streaming client-side.
- No `AgentInterface` prebuilt chat shell — custom chrome so the brand and
  raw-Lang toggle work; the OpenUI renderer itself is the real one.
- No mobile-perfect layout beyond responsive basics.

## Tasks (vertical slices)

1. Scaffold: `bun create vite` (react-ts), bunfig with minimumReleaseAge,
   Tailwind v4 + shadcn/ui init, base-path-aware vite config. Verify dev+build.
2. OpenUI loop: install `@openuidev/react-ui` + `@openuidev/react-lang` (+
   peers), render a hello-world OpenUI Lang string through `Renderer` with the
   built-in `openuiLibrary`, themed via `ThemeProvider` to the brand.
3. Presets: write 6+ canned OpenUI Lang programs; validate each with
   `createParser(library.toJSONSchema())` in a `bun test`-able script so they
   can't drift from the installed library.
4. Chat surface: prompt bar, message list, fake token streamer, raw-Lang
   toggle (side-by-side with syntax-ish styling), suggestion chips.
5. Interactivity + persistence: `onStateUpdate` → localStorage keyed by
   message; actions handled via `onAction`; copy text / CSV / PNG export.
6. Live mode: settings drawer (shadcn Sheet) with key/baseURL/model fields,
   browser `fetch` to `/chat/completions` with `stream: true`, system prompt
   generated from the library, errors surfaced in-chat.
7. Polish: hero, typography, motion, empty states, favicon/OG, README.
8. Verify: `BASE_PATH` build, browser test, screenshots + screen recording.

## Stack

- Bun + Vite + React 19 + TypeScript — repo default, static output.
- `@openuidev/react-lang` + `@openuidev/react-ui` (+ `react-headless`,
  `zustand`, `zod` peers) — the real OpenUI Lang renderer and the full
  built-in component library (charts/tables/forms), plus prompt generation.
- Tailwind v4 + shadcn/ui — app chrome (buttons, sheet, dialog, tooltip) per
  repo convention; OpenUI output styled by its own stylesheet + ThemeProvider.
- `html-to-image` — PNG export of a rendered answer.
- Playfair Display + Inter via @fontsource — self-hosted fonts so the static
  site has no runtime font dependency.

## Deferred and why

- Thread history/storage adapters: demo is a single session; cut for clarity.
- Vue/Svelte/channel surfaces, MCP tool providers, `Query()` data tools:
  outside the single-user browser demo.
- Editing/`mergeStatements` follow-up turns: cool but not needed for wow.
