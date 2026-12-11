# Silk Studio

A one-screen studio for draping a hot-pink silk banner — printed with your own
words or a logo — over a pedestal, sphere, cube, or stairs, then exporting a
PNG or a short WebM for Instagram and YouTube.

The cloth and the jelly soft body are simulated in the browser by
[NeDO Web Sim](https://github.com/scottstts/NeDO-Web-Sim) (`nedo-web-sim`), a
WebGPU port of the [Neural Deformable Optimizer](https://github.com/zhojyu/nedo).
Nothing is uploaded: text, images, snapshots, and clips stay on the device.

## What you can do

- Watch the "Dahling" silk fall and settle, then drag it with the mouse or a finger.
- Switch fabric: silk, satin, denim, velvet, or a jelly soft body. Each changes
  stiffness and sheen.
- Recolor the cloth, turn on wind, and scale gravity.
- Drop it onto a pedestal, sphere, cube, or stairs, and drop it again.
- Print your own text and a local image onto the cloth (woven fabrics; jelly
  wears its color).
- Pick a backdrop: cream, studio pink, black, or sunset.
- Frame the stage wide, square (1:1), or vertical (9:16).
- Save a PNG snapshot or a 5- or 10-second WebM clip.

WebGPU is required (Chrome or Edge 113+, Safari 26+). Without it, the studio
shows which browsers work. If the graphics device is lost mid-session, it
stops and offers **Start the studio again**.

## Run it

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # static dist/ (honors BASE_PATH for GitHub Pages)
```

`nedo-web-sim` is pinned to `0.1.0`. Later releases were newer than this
repo's 3-day install age gate. That version inlines its model weights as data
URLs, so they resolve under the Pages base path
`/tech-demos/nedo-silk-studio/` with no extra asset config.

Live: https://adahling.github.io/tech-demos/nedo-silk-studio/
