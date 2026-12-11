# Dahling Backdrop Booth

A one-screen studio for putting a person on a branded set. [LiteMatte](https://github.com/discipulab/LiteMatte) (MIT) runs a ~3 MB person-matting model in the browser — no API key, nothing uploaded — and the booth composites hot-pink, marble, black-and-gold, Aspen, neon, and holiday backdrops, plus blur, a solid color, or your own image.

Made for Alicia Dahling (Dahling Digital, Dahling Digital Daily, and Turbo the French Bulldog).

## What you can do

- **Start camera**, **upload a video or photo** (read locally), or watch the **built-in sample reel** before you grant any permission.
- Switch the background: blur, six Dahling sets, a color, or an uploaded image.
- Soften the edge, mirror the shot, and drag a before/after split. The split is preview-only.
- Optional lower third, with Alicia and Turbo presets, burned into the file.
- Download a **PNG** or record a **WebM** (optional mic) in **16:9**, **1:1**, or **9:16**. Takes stop at 60 seconds.

## Run it

```bash
bun install
bun run dev            # http://localhost:5173
bun run build          # static dist/ (honors BASE_PATH for GitHub Pages)
bun test
```

Live: https://adahling.github.io/tech-demos/litematte-backdrop-booth/

## Notes

- Model weights and the TensorFlow.js WASM binaries (and the threaded worker scripts) are copied into `dist/runtime/` so they load under the Pages base path. Inference stays on one WASM thread because GitHub Pages does not send the headers threaded WASM needs.
- `litematte@0.1.1` is vendored at `vendor/litematte`. Every npm release was published on 2026-12-08, inside this repo's 3-day install window, so the official tarball is committed instead of fetched from the registry. License: MIT, copyright discipulab.
- The sample reel is a muted, trimmed encode of [Antoni Shkraba's Pexels clip](https://www.pexels.com/video/woman-talking-in-front-of-camera-8048249/). WebM recording needs a browser with MediaRecorder (Chrome or Edge). The camera needs HTTPS or localhost.
