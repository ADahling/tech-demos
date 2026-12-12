# Dahling Photo 3D Playground

Turn one flat photo into a scene you can orbit, relight, and pelt with glow balls and paint. Made for Alicia Dahling (Dahling Digital, Dahling Digital Daily, and Turbo the French Bulldog).

The geometry and ball collisions follow [playbanana3](https://github.com/xikhar/playbanana3) (MIT, Shikhar Mishra). Depth comes from [Depth Anything V2 Small](https://github.com/DepthAnything/Depth-Anything-V2) running in the browser. No account and no API key. Photos stay on the device.

## What you can do

- The page opens on Turbo, already in 3D and slowly turning.
- Drop or pick another photo. A progress line shows while the depth model runs locally.
- Drag or touch to orbit. A key-light slider and pink, cream, and gold spotlights relight the picture.
- Tap to throw a glow ball or a paintball. Balls bounce off the photo.
- **Record 10s clip** saves a vertical or square WebM for Reels and Shorts. **Save PNG snapshot** saves a still. Both burn in the Turbo badge and `@turbo_thefrenchbulldog`.

## Run it

```bash
bun install
bun run dev            # http://localhost:5173
bun run build          # static dist/ (honors BASE_PATH for GitHub Pages)
bun test
```

Live: https://adahling.github.io/tech-demos/photo-3d-playground/

## Notes

- Turbo's depth is precomputed in `public/turbo-depth.bin`, so the first view does not wait on the model. A new photo downloads the ~26 MB Depth Anything weights and the ONNX Runtime WASM from `dist/runtime/`, under the Pages base path.
- Inference uses one WASM thread (`onnxruntime-web` 1.18, `ort-wasm-simd.wasm`). GitHub Pages does not send the headers threaded WASM needs.
- The studio uses WebGPU when the browser has it, and WebGL otherwise. If neither is available, the page shows a notice.
- WebM recording needs MediaRecorder (Chrome or Edge). A PNG snapshot still works without it.
- The photo is a crisp relief with a small, slow parallax. Orbit stays near the front so the subject does not smear.
- Clips and PNG snapshots are rendered at 1080×1920 (or 1080×1080) at about 12 Mbps, with the Turbo mark in the pixels. A software GPU can drop frames while it records at that size.
