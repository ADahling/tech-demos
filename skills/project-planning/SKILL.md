---
name: project-planning
description: Use when starting a new demo, scoping an idea, choosing a stack, or producing an MVP plan — opinionated Bun/shadcn planning.
---

# Project planning

Opinionated planning for a new demo: Bun as the runtime, an official scaffold, and shadcn/ui. Produce a short plan before writing app code.

## Workflow

1. Clarify the goal in one sentence and the single-user MVP boundary, with explicit outs.
2. Decompose the work into a small set of tasks grouped by user-visible outcome.
3. Research frameworks and libraries that could absorb whole tasks. Prefer prebuilt.
4. Start from `bunx create-*` (`create-next-app`, `create-vite`, `create-t3-app`, `create-tanstack`, `create-expo`).
5. Write `bunfig.toml` with `minimumReleaseAge = 259200` before install.
6. Use an opinionated framework when it removes wiring. Skip it for one-screen utilities.
7. Use shadcn/ui with the minimalist preset. Prefer blocks. Add components on demand.
8. Lay out components and services before writing code.
9. Keep the testing and git-hook surface minimal.
10. Produce a short plan.

## Planning Rules

- Build for one user first.
- Bun by default.
- Official scaffold.
- bunfig rule: create `bunfig.toml` with `[install]` and `minimumReleaseAge = 259200` before any install.
- shadcn default.
- Prebuilt over bespoke.
- Boring defaults. Novelty is a cost.
- Cut features before clarity.
- One opinionated framework.
- Organize by feature once there is more than one screen.
- Tests for critical logic only.
- Hooks for formatting and fast static checks only.
- Defer non-MVP.
- Re-evaluate after the first end-to-end slice.

## Output Shape

- Goal in one sentence.
- Single-user MVP and explicit outs.
- Outcome-oriented vertical-slice task list.
- Stack, with a one-line rationale for each choice.
- Deferred items and why.
