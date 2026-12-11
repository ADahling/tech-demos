# Dahling Dreams

A pop-up paper storybook for Dahling Digital. Three folded pages — Aspen Snow Day, Pink Porsche Drive, and Frenchie Park — built with the [Papercraft](https://github.com/xikhar/papercraft) kit (MIT) and Three.js. Prints, hinges, the macro lens, and the felt-piano helper come from that pack. The scenes, palettes, and chrome are original.

## What you can do

- Watch the book pop open, then flip pages. Drag, scroll, or turn on tilt to look around. Tap the page to fold it flat.
- Edit the banner line. It reprints on the paper without rebuilding the world.
- Switch paper colors: Dahling pink, cream, black, holiday.
- Turn on a quiet felt-piano loop.
- Save a PNG, or record an 8 second WebM. Frame the stage, a square, or a 9:16 Reel.

Everything runs in the browser. There is no image API and no key.

## Run it

```bash
bun install
bun run dev
bun run build   # static dist/, base path from BASE_PATH
bun test
```

Live: https://adahling.github.io/tech-demos/papercraft-popup-world/
