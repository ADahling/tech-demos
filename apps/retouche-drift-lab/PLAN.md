# Retouche Drift Lab — plan

## Goal

One sentence: a single-page "Dahling Digital" dashboard with deliberately planted typography and corner-radius drift, so that [Retouche](https://retouche.dev) ([repo](https://github.com/damien-schneider/retouche), by Damien Schneider) can pin every override in place and demonstrate its review-and-fix workflow.

## Single-user MVP and explicit outs

MVP: one developer runs `bun dev`, opens `localhost:5173`, sees Retouche dots on the planted overrides, opens the panel, compares an override against the component's own styling, and flips a visible "Apply fix" toggle that resolves one override through a proper variant so its pin disappears.

Outs (explicitly not building):

- No backend, no data fetching, no auth — all dashboard numbers are hardcoded.
- No routing library; the "fixed" state is a toggle, not a second route.
- No tests beyond typecheck + build: the demo's critical logic is visual and verified through the overlay itself.
- No Retouche voice sessions (experimental, needs API keys; setup.md says leave them off unless asked).
- No production hosting of the overlay: Retouche renders nothing in production builds by design (see "Hosted demo" below).

## Screens

One screen, the **Dahling Digital dashboard**:

- Header with brand, nav-ish actions, and the **"Apply fix" toggle** (a visible Switch).
- A stats row: four stat cards (MRR, active clients, open proposals, NPS).
- A revenue/activity card with a simple list.
- A **pricing tile** ("Studio plan") with price, feature list, and CTA button.
- A team/clients card with badges.

## What drift is planted

Typography overrides at call sites on design-system components (each gets a Retouche pin):

1. `CardTitle` on the MRR stat card overridden with an odd font size + weight (`text-[19px] font-light`).
2. `Button` (pricing CTA) overridden with `tracking-[0.18em] uppercase text-[13px]` — odd tracking at the call site.
3. `Badge` on a client row overridden with a text color pulled out of thin air (`text-[#b45f06]`).
4. `CardDescription` on the pricing tile overridden with `font-semibold text-foreground` — hierarchy drift (a description masquerading as a title).
5. The **fixable one**: the pricing tile's price line uses `CardTitle` with `text-4xl tracking-tight` bolted on at the call site. The fix toggle swaps it to `<CardTitle size="display">` — a real `size` variant added to `CardTitle` via cva — so the override (and its pin) disappears.

Nested-corner drift (at least two, pinned by Retouche's corner check):

6. The revenue chart surface: a `rounded-xl` (14px) white panel sitting 8px inside a `rounded-xl` muted frame — inner radius should be outer minus gap (~6px), so the curve doesn't follow the container. (Retouche only checks corners that sit inside the container's curve region, so the gap must be smaller than the outer radius for the misfit to register.)
7. The pricing tile's banner note: a `rounded-lg` (10px) panel inset 6px into a `rounded-lg` tinted wrapper — same mismatch, second corner pin.

The fix toggle resolves override #5 only; the others stay pinned on purpose, because Retouche's point is that the developer reviews each one.

## Stack (one-line rationale each)

- **Bun** — monorepo rule: runtime, package manager, script runner.
- **Vite + React 19 + TypeScript** (`bunx create-vite`, template `react-ts`) — official scaffold; Retouche requires React 19 and supports Vite dev servers.
- **Tailwind CSS v4** — Retouche reads Tailwind utilities by name at call sites; the drift is planted as utilities.
- **shadcn/ui, minimalist preset** (`bunx shadcn init`) — the design system whose components (`Button`, `Badge`, `Card*`) own typography; added on demand (`button`, `badge`, `card`, `switch`, `separator`).
- **retouche-dev** (dev dependency) — the demoed tool itself; wired per [retouche.dev/setup.md](https://retouche.dev/setup.md) (Vite plugin + `retouche-dev/instrument` first import + `<Retouche config>` next to the root + `retouche.config.ts`).

### bunfig / minimumReleaseAge note

`bunfig.toml` with `[install] minimumReleaseAge = 259200` (3 days) is created before any install, per AGENTS.md. `retouche-dev@0.1.3` was published 2026-11-29 (~2 days before this build), so the latest version is younger than the gate; `0.1.2` (2026-11-27) clears it. Plan: keep the gate and let Bun resolve to the newest version old enough. Only if the age-cleared version turns out broken will `retouche-dev` be exempted (via `minimumReleaseAgeExcludes`), and that will be noted here and in the PR.

## Retouche wiring (per setup.md)

- Design system: local `src/components/ui` (shadcn), Tailwind v4 utilities + cva variants; styling approach is Tailwind classes only (`className`), so no `props` config needed.
- Components that own typography, listed in `retouche.config.ts`: `Button`, `Badge`, `CardTitle`, `CardDescription` (each sets font-size/weight/tracking or text color in its cva/base classes). Left out: `Card`, `CardHeader`, `CardContent`, `CardFooter`, `Switch`, `Separator` — layout/containers that don't style their own text.
- `allow`: empty — every planted override should pin; that's the demo.
- Dev route `/api/retouche` served by the Vite plugin; no proxy/middleware/CSP in front of it in this scaffold.

## Hosted demo / production caveat

Retouche is dev-only: `<Retouche>` renders nothing in production builds and the instrument import installs nothing in production, so a static hosted build cannot show the overlay — this is by design, not a gap. Documented way to show the overlay: `bun run demo`, a script that runs the Vite dev server (the same as `bun dev`), opened on `localhost`. The README states this plainly.

## Vertical-slice tasks (outcome-oriented)

1. Scaffold boots: `bunfig.toml`, create-vite react-ts, React 19, Tailwind v4, shadcn init — `bun dev` shows a page.
2. Dashboard renders: header, stats row, revenue card, pricing tile, clients card, all through shadcn components.
3. Drift planted: the five typography overrides and two corner mismatches above are in place.
4. Fix toggle works: switch flips the price line between call-site override and `size="display"` variant.
5. Retouche wired: config + plugin + instrument + `<Retouche>`; dots appear, bar shows a count, panel shows call-site code.
6. Verified: `bun install`, `tsc --noEmit` (via `bun run typecheck`), `bun run build`, dev server, pins confirmed in browser; screenshot + recording captured.

## How to run

```sh
cd apps/retouche-drift-lab
bun install
bun dev          # open http://localhost:5173 — Retouche overlay is active
bun run demo     # same dev server; the documented way to show the overlay
bun run build    # production build — overlay compiled out
```

## Acceptance criteria

- `bun install`, `bun run typecheck`, and `bun run build` all pass.
- `bun dev` on localhost shows the dashboard with Retouche dots on every planted typography override and on both mismatched nested corners; the bar shows a count, not "Config error".
- Clicking a dot opens the panel with the changed properties, what they replaced, and the call-site code.
- Flipping "Apply fix" resolves the pricing-price override through the `CardTitle` size variant and its pin disappears; flipping back restores it.
- PR carries at least one screenshot and one video of pins, panel, compare, and the fix toggle.

## Deferred and why

- Second route for the fixed version — a toggle demonstrates the same thing with less wiring.
- Allow-list entries — the overlay's copy-to-config flow is mentioned in the README instead; planting then allowing drift would mute the demo.
- Render-highlight demo (Retouche's render flasher) — present in the panel for free, but not scripted into the demo's media.
- Deployment config — the overlay is dev-only, so hosting adds nothing the media doesn't show.
