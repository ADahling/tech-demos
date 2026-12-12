# Dahling Photo 3D Playground

## Goal

Turn one flat photo into a flashy, orbitable 3D scene Alicia can relight, pelt with glow balls and paint, and export as a watermarked Reel — with no account and no API key.

## Single-user MVP

Alicia opens the page and Turbo is already a slowly turning 3D photo. She can drop in another photo (it never leaves the browser), spin it, relight it with a key light and pink / cream / gold spots, tap to throw glow balls or paint splats, and save a 10s vertical WebM plus a PNG. Every export has the Turbo badge and `@turbo_thefrenchbulldog` burned into the pixels. Phone and desktop both work.

Out of scope: accounts, uploads to a server, paid depth APIs, normal maps, background inpainting, GLB export, multiplayer, and a gallery of sample scenes.

## Tasks

1. **Instant Turbo.** Precompute a depth grid for `turbo.jpg` and build the mesh on load so the first frame is already 3D and swaying, before any model download.
2. **Her photo.** Drop or pick a local image, run Depth Anything V2 Small in the browser with a progress state, and rebuild the mesh.
3. **Look and light.** Drag or touch to orbit. A key-light slider plus three colored spotlights relight the photo.
4. **Play.** Tap to throw a glow ball or a paintball. Balls bounce off the depth surface; paint sticks and spatters.
5. **Export.** Record a 10s 9:16 WebM or a 1:1 clip, and save a PNG. Composite the Turbo watermark onto the export canvas. Show the same mark on the live preview, on by default.
6. **Graphics notice.** Use WebGPU when the browser has it, WebGL when it does not, and a full-screen on-brand notice when neither can draw.

## Stack

- **Vite + React + TypeScript** — official `create-vite` scaffold, one screen, static `dist/` for GitHub Pages (`BASE_PATH` / `--base`).
- **Tailwind + shadcn/ui (base-nova)** — same chrome as the other Dahling demos; brand colors and Playfair on top.
- **three.js WebGPURenderer** — one material path (`MeshStandardMaterial`) that runs on WebGPU and falls back with `forceWebGL`.
- **playbanana3 geometry and collisions (MIT)** — depth-edge mesh cuts and tangent-plane ball collisions, adapted from Shikhar Mishra’s viewer. Nano Banana maps are not used.
- **Depth Anything V2 Small, quantized ONNX, via onnxruntime-web 1.18** — free, in-browser, no key. Weights live in the app and are served under the Pages base path. The runtime uses the single-thread SIMD WASM (`numThreads = 1`), because GitHub Pages does not send the headers threaded WASM needs. Turbo’s depth is precomputed so the model is not on the critical path.
- **MediaRecorder + a 2D composite canvas** — the WebM is the composited frames, watermark included, not a DOM overlay.

## Deferred

- Normal-map refinement and background layer fill from playbanana3. Mono depth is enough, and those maps need the paid model.
- Flashlight, basketballs, and GLB export. They are not the social-clip job.
- Server-side depth. It would require a key or an account.
