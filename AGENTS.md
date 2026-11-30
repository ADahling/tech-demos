# Cloud agent rules

## Scope

For the assigned demo, only add or update files inside `apps/<slug>/`.

Never touch other apps, root files, `skills/`, or `tracking/` unless the task says so.

Never create a new repository.

## Planning

Plan with `skills/project-planning/SKILL.md`.

Write `apps/<slug>/PLAN.md` first.

## Runtime

Use Bun as the runtime, package manager, and script runner.

Each app is self-contained, with its own `package.json`.

Before any install, create `bunfig.toml` in the app. It must contain:

```toml
[install]
minimumReleaseAge = 259200
```

## Scaffold

Start from an official `bunx create-*` scaffold. Prefer flags that skip install, then run `bun install`.

Use shadcn/ui with a minimalist preset via `bunx shadcn@latest init`. Add components on demand.

## Pull requests

Open one PR per demo.

The PR must include at least one screenshot and at least one video of the running app.
