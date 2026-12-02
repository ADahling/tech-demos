# Plannotator Playground

A one-page, browser-only "plan red-pen" playground inspired by
[Plannotator](https://github.com/backnotprop/plannotator): load (or paste) an
AI-agent implementation plan, mark any line or span **Delete**, **Replace**
(with new text), or **Comment**, and press **Send to agent** to see the exact
feedback packet a Plannotator-style review hands back to the agent — the
readable markdown it reads, plus copyable JSON.

No backend, no API keys.

## Run it

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # static dist/; Vite base comes from BASE_PATH
```

## What it mirrors from Plannotator

The annotation model and feedback format are reimplemented faithfully from
the upstream source (dual-licensed MIT/Apache-2.0 by backnotprop):

- **Annotation types** — upstream's `AnnotationType`: `DELETION` (the Redline
  tool), `COMMENT`, and `GLOBAL_COMMENT`, with the verbatim `createdA`
  timestamp field. This playground's **Replace** is upstream's *direct edit*:
  it is applied to the plan source and exported as the `# Direct Edits`
  unified diff (built with the same `diff` package function,
  `createTwoFilesPatch`, and the verbatim preamble).
- **Feedback export** — `# Plan Feedback`, "I've reviewed this plan and have
  N pieces of feedback:", numbered `## N. (line X)` entries (`Remove this` /
  `Feedback on: "…"` / `General feedback about the plan`), trailing `---`,
  composed with the Direct Edits section exactly as upstream's
  `composeFeedbackWithDirectEdits` does.
- **Deny wrapper** — the verbatim `YOUR PLAN WAS NOT APPROVED.` prompt from
  `planDenyFeedback`, naming `ExitPlanMode`.

Why reimplement instead of importing: the upstream plan-review UI
(`@plannotator/editor`) is not published to npm, and the published
`@plannotator/ui` / `@plannotator/core` packages ship raw monorepo TypeScript
whose latest releases fail this repo's 3-day `minimumReleaseAge` install
gate. See `PLAN.md` for details.

## Stack

Bun · Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI,
nova preset) · marked + DOMPurify · diff · lucide-react.
