# Plan: plannotator-playground

## Goal

A one-page, browser-only "plan red-pen" playground inspired by
[Plannotator](https://github.com/backnotprop/plannotator): load or paste an
AI-agent implementation plan (markdown), mark spans Delete / Replace /
Comment, and press **Send to agent** to see the exact feedback packet a
Plannotator-style review would hand back to the agent.

## Single-user MVP and explicit outs

In scope (MVP):

- Load one of 3 bundled sample plans, or paste your own markdown.
- Select any line or span in the rendered plan; a floating toolbar offers
  **Delete**, **Replace** (with new text), and **Comment**.
- A **global comment** composer for plan-wide feedback.
- Annotations render inline (colored highlights by type) and in a sidebar
  list where each one can be edited or removed.
- **Send to agent** opens a packet panel: the readable markdown feedback
  (Plannotator's deny format) plus copyable JSON.
- Works at mobile widths (sidebar collapses into a sheet).
- Static build deployable under `BASE_PATH` (GitHub Pages subpath).

Explicit outs:

- No backend, no API keys, no persistence beyond the page session.
- No code review / diff review, HTML annotation, images, replies/threads,
  quick labels, sharing, or Vim controls (all exist upstream; out of scope).
- No real agent round-trip — the packet panel *is* the demo's endpoint.

## Fidelity to Plannotator (research notes)

Read from the upstream source (`packages/ui/types.ts`,
`packages/ui/utils/parser.ts`, `packages/core/feedback-templates.ts`,
`packages/shared/direct-edits.ts`):

- Plan-review annotation types are the enum `AnnotationType`:
  `DELETION` (the "Redline" tool), `COMMENT`, and `GLOBAL_COMMENT`.
  Annotations anchor to a block + selected `originalText` and carry a
  `createdA` timestamp (that field name is verbatim upstream).
- There is **no "Replace" annotation type upstream**. Replacements are done
  by editing the document directly ("Direct edits"), which export as a
  `# Direct Edits` section holding a unified diff
  (`createTwoFilesPatch` from the `diff` package) with the preamble
  "The user edited the document directly. Apply these exact changes — a
  unified diff against the version you submitted:".
- The annotation export (`exportAnnotations`) is
  `# Plan Feedback`, then "I've reviewed this plan and have N pieces of
  feedback:", then numbered `## N. (line X)` entries:
  - DELETION → `Remove this` + fenced original text +
    `> I don't want this in the plan.`
  - COMMENT → `Feedback on: "<selected text>"` + `> <comment>`
  - GLOBAL_COMMENT → `General feedback about the plan` + `> <comment>`
  - trailing `---`.
- The deny wrap (`planDenyFeedback`) prepends
  `YOUR PLAN WAS NOT APPROVED.` with the resubmission rules, naming the
  `ExitPlanMode` tool.
- Direct edits compose with annotations as
  `<edits section>\n\n---\n\n<annotations section>`
  (`composeFeedbackWithDirectEdits`).

This demo mirrors all of the above. Its UI-level **Replace** action is
implemented as Plannotator's direct-edit mechanism: each Replace annotation
contributes to a `# Direct Edits` unified diff of `plan.md (original)` →
`plan.md (edited)`, and is also listed in the sidebar/inline like the other
marks.

### Why reimplement instead of importing Plannotator packages

- `@plannotator/editor` (the actual plan-review UI) is **not published to
  npm** (404) — it is a monorepo-internal app wired to the hook server's
  `/api/plan`, `/api/approve`, `/api/deny` endpoints.
- `@plannotator/ui` and `@plannotator/core` are published but ship raw
  monorepo TypeScript sources whose exports drag in the full app surface
  (CodeMirror, Mermaid, KaTeX, viz-js, pele, web-highlighter…), and their
  latest releases (core 0.25.38 on 2026-12-01, 0.25.37 on 2026-11-29) fail
  this repo's `minimumReleaseAge = 259200` (3-day) gate at build time.
- So the annotation model, export format, and deny template are
  **reimplemented faithfully** here (verbatim template strings, same field
  names, same entry shapes), with `diff`'s `createTwoFilesPatch` — the same
  function upstream uses — for the Direct Edits section. Plannotator is
  dual-licensed MIT/Apache-2.0; attribution in the app README.

## Tasks (vertical slices)

1. **Scaffold boots**: `bunfig.toml` (release-age gate) → `bun create vite`
   (react-ts) → Tailwind v4 → `bunx shadcn init` (minimalist) →
   `bun run dev` renders a shell page.
2. **Plan renders**: markdown → line-tracked blocks → sanitized rendered
   HTML; sample-plan picker + paste dialog.
3. **Red pen works**: text selection → floating toolbar → Delete / Replace /
   Comment / line-range resolution; inline `<mark>` highlights per type.
4. **Sidebar manages**: document-ordered annotation list, edit text /
   replacement, remove, global comment, clear all.
5. **Packet ships**: Send to agent → panel with readable markdown
   (deny wrap + Direct Edits diff + numbered entries) and copyable JSON.
6. **Fits the repo**: `BASE_PATH`-aware Vite base, static `dist/`, verified
   under `/tech-demos/plannotator-playground/`, mobile widths pass.

## Stack

- **Bun** — repo-mandated runtime/package manager.
- **Vite + React 19 + TypeScript** (`bun create vite`, react-ts) — official
  scaffold; one-screen utility, so no app framework.
- **Tailwind CSS v4 + shadcn/ui** (minimalist preset) — repo convention;
  Button, Badge, Card, Dialog, Sheet, Textarea, Tabs, ScrollArea on demand.
- **marked + DOMPurify** — markdown rendering, sanitized; small and boring.
- **diff** — `createTwoFilesPatch`, the exact function Plannotator uses for
  Direct Edits.
- **lucide-react** — icons, matching the sibling app.

## Deferred and why

- Quick labels, annotation replies, image attachments: upstream features
  that don't change the core red-pen → packet story.
- Plan revision diff view ("what changed after deny"): needs a second plan
  version; out of the one-page MVP.
- Persistence (localStorage): nice-to-have, not needed to demo the loop.
- Share links: upstream uses encrypted uploads; no backend here.
