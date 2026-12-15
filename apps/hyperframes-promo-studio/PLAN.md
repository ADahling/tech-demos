# Dahling Promo Studio

## Goal

Alicia opens one page and a polished promo is already playing, then she swaps the photo, headline, and tagline and downloads a full-resolution clip, with no account and no API key.

## Single-user MVP

The page opens on Turbo, headline “Dahling Digital”, and a short tagline, already looping in a HyperFrames composition. She can drop in a local photo (it never leaves the browser), edit the words, pick Luxe, Playful, or Bold, and switch Story 9:16, Square 1:1, or YouTube 16:9. Download exports about 8 seconds at the real pixel size, with a progress line. A PNG still is included. A Turbo badge watermark is optional and off by default. Phone and desktop both work.

Out of scope: accounts, uploads, the HyperFrames Node renderer (`@hyperframes/engine`, Puppeteer, FFmpeg), captions, music, multi-scene timelines, and a project gallery.

## Tasks

1. **Already playing.** Serve a HyperFrames HTML composition through `@hyperframes/player` so the first frame is the promo, looping, before any click.
2. **Her promo.** Photo drop or file picker, headline, and tagline rebuild the composition and the player restarts.
3. **Three styles, three sizes.** Luxe, Playful, and Bold each have kinetic type, a photo reveal, and an end sting. Story, square, and YouTube share one design with a layout per aspect.
4. **Download.** Seek the same composition with the HyperFrames runtime, paint each frame, and encode MP4 with WebCodecs plus `mp4-muxer` when the browser can. Otherwise record WebM with MediaRecorder. Show progress. Offer a PNG still. If recording is missing, say so in plain language.
5. **Optional mark.** A round Turbo badge and `@turbo_thefrenchbulldog`, off unless she turns it on.
6. **Phone.** Controls stack under the stage. No horizontal scroll.

## Stack

- **Vite + React + TypeScript** — official `create-vite` scaffold, one screen, static `dist/` for GitHub Pages (`BASE_PATH` / `--base`).
- **Tailwind + shadcn/ui (base-nova)** — same chrome as the other Dahling demos. Brand pink, black, and cream sit on top.
- **`@hyperframes/player` 0.10.40** — embeddable player. Newest release that is at least three days old. It loads our composition and injects `hyperframe.runtime.iife.js` from a same-origin `runtime-src`, so GitHub Pages does not depend on a CDN.
- **HyperFrames composition HTML** — `data-composition-id`, `class="clip"`, `data-start` / `data-duration` / `data-track-index`, and a paused GSAP timeline on `window.__timelines`. That contract is HeyGen’s. The layouts, styles, and studio controls are ours.
- **GSAP 3.15.1** — the timeline the runtime seeks. Loaded from our own `public/` file so the iframe does not call a CDN.
- **modern-screenshot + mp4-muxer** — our export glue. The official MP4 path needs Node and headless Chrome, which this static site cannot run. We seek the runtime, rasterize the frame, and mux an MP4, or fall back to WebM.

## Deferred

- `@hyperframes/engine` MP4 renders. They need Puppeteer and FFmpeg on a server.
- Captions, voiceover, and music. The social clip is silent on purpose so autoplay is allowed.
- Editing the GSAP timeline by hand. Three finished styles are the product.
