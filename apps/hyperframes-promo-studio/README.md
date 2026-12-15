# Dahling Promo Studio

A social promo that is already playing when the page opens. Swap the photo, the headline, and the tagline, pick a look, and download the clip. Nothing is uploaded. There is no account and no API key.

Live page: https://adahling.github.io/tech-demos/hyperframes-promo-studio/

## What is HyperFrames, and what is ours

[HyperFrames](https://github.com/heygen-com/hyperframes) by HeyGen (Apache-2.0) treats a video as an HTML document: a composition id, clip timing attributes, and a paused GSAP timeline on `window.__timelines`. This app uses the published pieces that run in a browser:

- `@hyperframes/player` **0.10.40** plays the composition. Newer releases were younger than three days when this demo was pinned.
- `hyperframe.runtime.iife.js` from that package seeks the timeline. It is copied into the site at build time so the page does not call a CDN.
- GSAP **3.15.1** is the animation runtime HyperFrames expects. It is served from this app as well.

The three looks (Luxe, Playful, Bold), the Story / Square / YouTube layouts, the studio controls, and the download are Dahling glue. They are not part of HyperFrames.

`@hyperframes/engine` is the official MP4 renderer. It drives headless Chrome and FFmpeg on Node, so a static site cannot use it. Download seeks the same runtime, paints each frame from the live composition, and muxes an MP4 with WebCodecs and [`mp4-muxer`](https://github.com/Vanilagy/mp4-muxer) when the browser can encode H.264. Otherwise it records a WebM. A PNG still is the same paint of one frame. The clip is silent so browsers will autoplay it.

## Run

```sh
bun install
bun run dev
```

```sh
BASE_PATH=/tech-demos/hyperframes-promo-studio/ bun run build -- --base=/tech-demos/hyperframes-promo-studio/
```

The production build is a static `dist/` for GitHub Pages.
