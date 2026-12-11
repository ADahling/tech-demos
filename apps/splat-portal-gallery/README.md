# Splat Portal Gallery

Wander photoreal Gaussian-splat scans and hop between three worlds through
glowing bubble portals. A playful showcase of
[Gaussian-Splat-Lite](https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite)
(`gaussian-splat-lite` + `three`): WebGPU rendering with an automatic WebGL2
fallback, offscreen splat captures feeding the portal views, and the library's
built-in SDF edits behind the tint / hide-region sliders.

Live: https://adahling.github.io/tech-demos/splat-portal-gallery/

## Play

- **Look** — drag with the mouse (or one finger).
- **Move** — WASD / arrow keys, `E`/`Space` up, `Q`/`Shift` down; on touch,
  the on-screen stick; pinch to dolly.
- **Travel** — click/tap a bubble, or walk straight into it. The bubble shows
  a live view of the destination world; the arrival view matches what you saw
  inside it.
- **Sliders** — *Color tint* applies a whole-scene SDF multiply edit;
  *Hide region* grows an invisible sphere from the scene's heart that erases
  splats (the library's `SplatEdit`/`SplatEditSdf`). *Reset* restores the
  spawn view and clears the edits.
- The badge in the corner says whether you are on **WebGPU** or **WebGL2**;
  append `?backend=webgl` to force the fallback, `?world=lizard` or
  `?world=raccoons` to start elsewhere. With neither API available the app
  shows a friendly notice instead.

## How the portals work

Published `gaussian-splat-lite` (1.11.1 at build time) does not yet include
the v2.0 portal shader modifiers from the author's Bubble Portals preview, so
portals are built from the stable API instead: each destination world lives in
its own `THREE.Scene` with its own `GaussianSplatRenderer`, and a
`SplatCapture` renders it offscreen (throttled, half-resolution). The bubble
is a sphere whose TSL node material samples that capture in screen space with
a watery wobble plus a fresnel rim — a lens into the other world. The capture
camera sits at the destination spawn and copies your orientation, so when the
travel circle finishes growing, the swap to the live scene is seamless.

## Scenes, sources, and licenses

Nothing heavy is committed here: scenes stream from commit-pinned
`raw.githubusercontent.com` URLs (CORS `*`).

| World | File (size) | Source | License |
| --- | --- | --- | --- |
| Junk Shop | `JunkShop-SH3.sog` (16 MB) | [Gaussian-Splat-Lite repo](https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite) (bundled example scene) | Scene "Junk Shop" by Alex Treviño, original concept Anaïs Maamar — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); splat bundled in the Apache-2.0 library repo |
| Horned Lizard | `hornedlizard.spz` (18 MB) | [nianticlabs/spz samples](https://github.com/nianticlabs/spz) | [MIT](https://github.com/nianticlabs/spz/blob/main/LICENSE) (repo-wide) |
| Raccoon Family | `racoonfamily.spz` (24 MB) | [nianticlabs/spz samples](https://github.com/nianticlabs/spz) | [MIT](https://github.com/nianticlabs/spz/blob/main/LICENSE) (repo-wide) |

The home world loads first with a progress bar (~16 MB); the other two
download in the background while their bubbles shimmer. In-app credits are
shown in the footer of every world.

## Develop

```sh
bun install
bun run dev    # http://localhost:5173
bun run build  # static dist/, honors BASE_PATH (see .github/workflows/pages.yml)
```

## Caveats

- WebGPU could not be exercised in CI of this repo's agent environment
  (headless Chrome exposes a stub adapter); it follows the library's own
  supported path, and `?backend=webgl` forces the tested fallback.
- The framing of each world is computed from splat-center quantiles at load
  time, so spawn points are heuristic rather than hand-authored.
- No collision: you fly, gently clamped to the scene's surroundings.
