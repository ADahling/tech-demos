# Dahling Backdrop Booth — plan

## Goal

A one-screen, fully client-side booth where Alicia (or Turbo) stands in front of
a branded backdrop — live camera, a local video/photo, or a built-in sample —
and exports a PNG or WebM for videos, calls, and social posts, using LiteMatte's
real in-browser person matte.

## Single-user MVP

Built for one user: Alicia Dahling (Dahling Digital, Dahling Digital Daily,
French Bulldog Turbo).

In scope:

- Landing that looks finished before any camera permission. The built-in sample
  reel plays immediately. A large **Start camera** button, **Upload a video or
  photo** (object URL only, never uploaded), and the sample reel are the source
  controls.
- Live matte via `litematte` (`createLiteMatte` + `createCompositor`): blur,
  six procedural Dahling backdrops (hot-pink studio, cream marble, black luxe
  with gold, Aspen snow, neon "Dahling Digital" sign, holiday), an uploaded
  backdrop image, and a solid color.
- Edge-softness slider (CPU blur of the model-grid mask before the compositor's
  contrast boost), mirror toggle, before/after split dragged on the viewfinder.
  The split is preview-only; PNG and WebM are the full "after" frame.
- Optional lower third burned into the export ("Alicia Dahling · Dahling
  Digital" and "Turbo · @turbo_thefrenchbulldog" presets, or custom lines).
- PNG snapshot and WebM recording (MediaRecorder on the output canvas, optional
  mic) at 16:9, 1:1, and 9:16.
- FPS counter. On-brand notices for no camera, denied permission, missing
  WebGL 2, WASM failure, and browsers that cannot record WebM.
- Model weights and TF.js WASM (and any worker files the package ships) are
  copied from `node_modules` into `dist/runtime/` and served under
  `import.meta.env.BASE_URL`, so GitHub Pages at
  `/tech-demos/litematte-backdrop-booth/` does not depend on a CDN. WASM
  threads stay at 1 because Pages cannot send cross-origin isolation headers.

Explicit outs:

- No backend, accounts, uploads, or analytics.
- No MP4 (MediaRecorder gives WebM).
- No multi-person tracking, green-screen keying, or background gallery beyond
  the six presets plus upload and solid color.
- No virtual camera / OBS plugin.
- Recording caps at 60 seconds so a tab cannot fill memory.
- The comparison divider is not burned into exports.

## Tasks (vertical slices)

1. Scaffold: `bunx create-vite` react-ts, `bunfig.toml` with
   `minimumReleaseAge = 259200` before install, Tailwind v4 + shadcn/ui
   (base-nova), base-path-aware Vite config. Pin `litematte@0.1.1` and
   TF.js `4.22.0` (the version the package was built against).
2. Runtime assets: Vite plugin serves and emits `litematte/model` plus
   `@tensorflow/tfjs-backend-wasm` wasm/worker files at `runtime/`.
3. Matte loop: sample reel autoplays, frames are center-cropped to the chosen
   aspect, segmented, composited (blur or ImageBitmap backdrop), then copied
   to a 2D stage canvas for lower-thirds, snapshots, and recording.
4. Controls: backdrop grid, color, upload, softness, mirror, split, lower
   third, framing, mic, PNG, WebM.
5. Notices and the pre-permission landing.
6. Prove it: `bun test` for crop, mask soften, and notice copy; `bun run build`
   with `BASE_PATH=/tech-demos/litematte-backdrop-booth/`; browser pass on the
   sample reel; screenshot and screen recording.

## Stack

- **Bun + Vite react-ts** — repo default, static `dist/`.
- **litematte 0.1.1, vendored** — the real browser runtime (TF.js WASM
  segmenter, inlined sampler.wasm, WebGL compositor). Every npm release
  (0.0.0-stage, 0.1.0, 0.1.1) was published 2026-12-08, inside the 3-day
  `minimumReleaseAge` window, so there is no older version to pin. The
  official 0.1.1 tarball lives at `vendor/litematte` (MIT) and is installed
  as `file:./vendor/litematte` instead of being fetched from the registry.
- **@tensorflow/tfjs-core, tfjs-converter, tfjs-backend-wasm 4.22.0** — the
  peer versions LiteMatte's web package tests against.
- **Tailwind v4 + shadcn/ui (base-nova)** — buttons, sliders, switches, inputs.
  Same kit as the other Dahling demos. Before/after drag is our own viewfinder
  behavior (the interaction is the familiar comparison-slider pattern, drawn
  over the live canvases so we don't pull in a static-image component).
- **Playfair Display + Geist via @fontsource** — self-hosted serif and sans.
- **Procedural canvas backdrops** — no stock photo licenses, tiny, and they
  recompose for 16:9, 1:1, and 9:16.
- **Pexels clip (Antoni Shkraba, Pexels License)** — short person-on-camera
  reel so the matte is obvious with no webcam. Trimmed, muted, committed
  under `public/sample/`.
- **oxlint + bun test** — lint like the other apps; tests only for crop math,
  mask softening, and camera-error copy.

## Deferred and why

- Threaded WASM. It needs `SharedArrayBuffer` and COOP/COEP, which GitHub
  Pages does not send. One thread is the configuration that actually runs live.
- A custom WebGL compositor with an exposed softness uniform. Softening the
  grid mask before `render()` uses the real compositor (blur kernel and
  replacement cover-fit included) instead of forking it.
- Green-screen upload, beauty filters, teleprompter. Not the booth.
