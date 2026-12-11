# Silk Studio — plan

## Goal

A one-screen, fully client-side studio where Alicia drops a hot-pink silk banner
printed with her own text or logo onto studio props, plays with fabric physics,
and exports a PNG or a short WebM clip framed for Instagram (1:1) or
Shorts/Reels (9:16) — all powered by NeDO Web Sim's neural cloth solver on
WebGPU.

## Single-user MVP

- Opens on a finished-looking scene: hot-pink silk reading "Dahling" falling
  onto a pedestal under soft studio lighting. No setup step.
- Drag the cloth with mouse/touch (spring grab on nearest vertex).
- Fabric presets: silk, satin, denim, velvet (cloth material patches) and
  jelly (volumetric soft body, rebuilt topology).
- Cloth color picker, wind toggle + strength, gravity slider, prop picker
  (sphere, box, stairs, pedestal), reset.
- Print studio: custom text and/or a local image file (object URL only, never
  uploaded) composited onto a canvas texture; background presets (studio pink,
  black, cream, gradient).
- Export: one-click PNG snapshot and 5–10 s WebM recording of the canvas
  (MediaRecorder + captureStream), with 1:1 and 9:16 stage framing.
- FPS counter; friendly on-brand notice when WebGPU is missing (Chrome/Edge,
  Safari 26+).

### Explicit outs

- No accounts, persistence, server, or analytics.
- No MP4 export (MediaRecorder gives WebM; good enough for IG/YT upload).
- No texture printing on the jelly soft body (tet surface has no UVs in
  nedo-web-sim 0.1.0); jelly uses the picked color with a glossy material.
- No mobile-first layout work beyond a usable responsive panel.
- No multi-cloth scenes, garments, or stitching.

## Stack

- **Bun + Vite (react-ts scaffold)** — repo default; static build with
  `base: process.env.BASE_PATH ?? "/"` like diagram-studio.
- **nedo-web-sim pinned to exactly 0.1.0** — every later version (0.2.0–0.5.0,
  latest 0.5.0 published 2026-12-09) is younger than the repo's 3-day
  `minimumReleaseAge`; 0.1.0 (2026-12-07) is the newest installable version.
  Its weights ship as inlined base64 data URLs, so no asset/base-path risk.
  0.1.0 API notes: no `warmPipelines`, no rigid solver, colliders are
  plane/sphere/capsule/box/trimesh, `grab(vertex, target, stiffness)`.
- **three@0.187.0 (`three/webgpu`, `WebGPURenderer`)** — shared GPUDevice with
  the sim via `getWebGPUDevice`, zero-readback binding via
  `createThreeBinding`; `MeshPhysicalMaterial` sheen sells silk/satin/velvet.
- **Tailwind 4 + shadcn/ui (base-nova, neutral)** — same control-panel kit as
  diagram-studio: slider, switch, select, button, label, tabs, tooltip.
- **@fontsource/playfair-display** — elegant serif for brand UI and the
  canvas-rendered cloth text (bundled, offline).
- **oxlint** — repo's lint convention.

## Vertical slices

1. **Silk falls on a pedestal** — scaffold, WebGPU gate, world + cloth +
   pedestal collider, physical material with canvas "Dahling" texture, studio
   lights, fixed camera, FPS counter.
2. **Play with it** — pointer grab/drag, fabric presets, color picker, wind,
   gravity, props, reset.
3. **Make it yours** — print panel (text + local image), background presets.
4. **Ship it** — PNG snapshot, WebM recorder, 1:1 / 9:16 framing, polish pass
   on the brand look.
5. **Prove it** — `bun run build` under `/tech-demos/nedo-silk-studio/`,
   headless-Chrome WebGPU screenshot + clip, README, PR.

## Deferred and why

- Rigid-body props knocking around (needs nedo-web-sim >= 0.4 rigid solver —
  blocked by minimumReleaseAge).
- GIF export, camera orbits/keyframes, multiple cloths: flash without new
  utility; cut for clarity.
