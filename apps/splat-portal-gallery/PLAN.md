# Splat Portal Gallery — plan

## Goal

A playful static web toy where you wander photoreal Gaussian-splat scans and hop
between three worlds through glowing bubble portals, built on
[gaussian-splat-lite](https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite).

## Single-user MVP and explicit outs

One visitor, one page, no accounts, no server. In scope:

- Walk/fly around one scanned splat scene (desktop WASD + mouse-drag look;
  mobile one-finger look + on-screen move stick).
- Two glowing bubble portals per world, each showing a live view of a different
  scanned world inside; click/tap or walk through to travel with a smooth
  grow-to-fullscreen transition.
- Sliders for color tint and hide-region (library's built-in SDF edits), FPS
  counter, WebGPU/WebGL2 badge, reset button, friendly controls hint, loading
  progress, graceful "not supported" screen.

Explicit outs: no physics/collision (fly camera with gentle clamps), no audio,
no scene editor, no save/share, no v2.0 shader-modifier portals (unpublished on
npm — verified: latest is 1.11.1), no streaming LOD schedulers (our scenes are
single files; `SogStreamScheduler` needs an unpacked `lod-meta.json` directory
and the author's hosted LOD scenes sit behind a private, signed blob store
without CORS).

## Vertical slices

1. **See a world** — Vite+React+TS scaffold, WebGPU renderer with WebGL2
   fallback, load Junk Shop `.sog` into a `SplatMesh`, orbit-ish fly controls,
   loading progress, backend badge, FPS counter, unsupported screen.
2. **Peek through a bubble** — `SplatCapture` renders each destination world
   offscreen each ~2 frames into a target; bubble sphere with a TSL node
   material samples it in screen space + fresnel rim glow → portal illusion.
3. **Travel** — raycast click/tap or proximity trigger; bubble swells over the
   camera, worlds swap at full cover, ease back; camera lands at destination
   anchor. Hint toast updates.
4. **Play with it** — shadcn panel: tint slider (hue → `SplatEdit` ALL-SDF
   multiply), hide-region slider (sphere `SplatEditSdf` with opacity 0),
   reset button. Mobile layout pass.
5. **Ship** — base-path-safe build (`BASE_PATH` env like sibling apps), README
   with asset sources/licenses, screenshots + video, PR.

## Stack

- **Bun** — repo rule; runtime and package manager.
- **Vite + React + TS** (`bunx create-vite`) — official scaffold; matches the
  sibling apps and the Pages workflow (`BASE_PATH` env → `base`).
- **three 0.187 + three/webgpu** — peer of gaussian-splat-lite (>= 0.187);
  `WebGPURenderer` falls back to WebGL2 by itself, giving the required badge
  split for free.
- **gaussian-splat-lite 1.11.1** — the demoed library: splat rendering,
  `SplatCapture` for portal views, `SplatEdit`/`SplatEditSdf` for the sliders.
- **Tailwind v4 + shadcn/ui** — repo rule; Card/Slider/Button/Badge only.

## Scenes (all fetched from pinned-commit raw.githubusercontent.com URLs, CORS `*`)

| World | File | Size | License |
| --- | --- | --- | --- |
| Junk Shop | `JunkShop-SH3.sog` from the Gaussian-Splat-Lite repo | 16 MB | scene CC-BY 4.0 (Alex Treviño), splat bundled in the Apache-2.0 library repo |
| Horned Lizard | `hornedlizard.spz` from nianticlabs/spz | 18 MB | MIT (repo-wide) |
| Raccoon Family | `racoonfamily.spz` from nianticlabs/spz | 24 MB | MIT (repo-wide) |

Current world loads first (progress bar); the other two load lazily in the
background for portal previews. Nothing large is committed to the repo; the
Pages bundle stays tiny.

## Deferred and why

- Streaming LOD scheduler demo — needs hosted LOD directories we don't have.
- Collision/walk physics — fly camera is enough fun for the MVP.
- Portal parallax from head position — screen-space capture mapping already
  reads as a window; revisit only if cheap.
- v2.0 portal shader modifiers — not on npm yet; swap in when published.
