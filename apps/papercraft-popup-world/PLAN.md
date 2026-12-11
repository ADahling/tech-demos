# Dahling Dreams — plan

## Goal

A one-screen static storybook that opens on a folded-paper 3D pop-up of Alicia's world — French bulldogs, a hot-pink Porsche, snowy Aspen — and lets her flip pages, retitle a paper banner, recolor the sheet, and save a PNG or an 8-second WebM for Reels, all in the browser.

## Single-user MVP and explicit outs

One person, one tab, fully client-side. No accounts, no server, no API keys, no image-generation services.

In scope:

- A Three.js pop-up diorama built on the Papercraft kit (`xikhar/papercraft`, MIT): vendored `assets/lib` plus the popup-3d harness, with our own scenes (the countryside example is not reassembled).
- First load pops the page open: cards rise on hinges with the kit's spring, paper fibre, cut edges, and a tilt-shift lens.
- Three pages: **Aspen Snow Day**, **Pink Porsche Drive**, **Frenchie Park**. Flip folds the current page and opens the next.
- Look around by drag, scroll wheel, or device orientation (pitch stays in the kit's 40–55° band).
- Editable headline printed on a paper banner.
- Four theme presets that rebuild the sheet: Dahling pink, cream, black, holiday.
- Optional felt-piano loop from `paper-music.js` (off until tapped).
- PNG snapshot and an 8-second WebM (`MediaRecorder` on the canvas) in the live frame, square 1:1, or vertical 9:16.
- Phone and desktop. A plain notice if WebGL is missing.
- `BASE_PATH` / `--base` so Pages serves `/tech-demos/papercraft-popup-world/`.

Explicit outs: walking a hero, AI prints, accounts, audio inside the WebM (the recorder is the canvas), a downloadable PDF of the book, more than three pages.

## Paper spec

```text
BRIEF      A pop-up storybook for Alicia Dahling: Aspen snow, a hot-pink Porsche 911,
           three French bulldogs (Turbo and company). Flashy on first load, useful for
           social stills and Reels. Must be procedural cardstock. Must not call an image
           API or show a table, sky, or horizon. The book itself is the brief, so pages
           flip; the sheet still runs past the frame.
SUBJECT    Dahling Dreams. The reader sees the dogs and the pink car first, then the
           mountains. Twist: the same paper world is a content tool (headline, theme,
           1:1 and 9:16 capture).
STOCK      Cream cardstock under every print (cool #eef2f6 on the snow page). Fibre
           quiet (kit paperTextures, fibres ~1.5). Black theme darkens the ground
           print, not the stock, so the cards stay paper.
PALETTE    Derived per theme in src/world/themes.js (not the countryside hexes).
           Dahling: snow blue-white ground, pine, ink, hot pink #FF3EA5 lead, cream,
           lilac-blue snow leak. Cream: warm paper, pink only as accent. Black: charcoal
           ground, cream cards, pink car. Holiday: cranberry, gold, pine, pink.
LIGHT      snow-bright for Dahling/holiday (key #fbf0e0, fill #a4bbe0, leak #6c84b0).
           Cream uses a warmer key. Black lowers exposure and deepens the vignette.
           Key from the side, ~50° up.
LENS       fov 27, pitch 48, dist ~54. Sharp band on the dogs and the car. Near cards
           and far peaks blur (maxBlur ~14 at 1080, fewer taps on a small screen).
FORMAT     Live stage, 1080 square, 1080×1920 reel. Clip is 8s.
GROUND     Aspen: snow washes, a curving ski track, paw prints. Drive: a dark road with
           a torn cream edge. Park: muted paper lawn and a gravel path. No river.
LAYOUT     One leading line per page (track, road, path). Dogs and car off-centre.
           Banner stands in the sharp band, not in the reel's bottom caption zone.
           Mountains are nested sails. Pines are slotted crosses.
MOTION     Kit hinge spring, nearest card first, ~1s settle. Page flip is fold-flat,
           then the next page rises. Idle sway on trees and dogs. Snow or butterflies
           from paper-life.js. Drag / wheel / deviceorientation sets the harness yaw
           and pitch inside its clamps.
LIFE       Aspen: falling paper snow. Drive: a little snow and sway. Park: butterflies.
TYPES      Facing cards (dogs, banner, wheels, flowers), full crosses (pines, park
           trees), stacked sails (mountains, drifts), box fold (cabin), prism fold
           (Porsche body and cabin).
SOUND      Kit flap foley on rise/fold. Optional felt-piano loop (paper-music.js),
           off until the switch is tapped. Music leads; flaps stay sparse.
BANNED     Gloss, grey shadows, sticker halos, video-game green, pure white or black
           ink, sky, a table, copied countryside pieces, generated images.
QA         Settled frame and a mid-rise frame on desktop and a narrow viewport.
           Square and 9:16 letterbox. Headline edit, theme swap, PNG, WebM.
```

## Vertical slices

1. **The book opens** — Vite app, vendored kit, Aspen page pops up under the lens, WebGL fallback.
2. **Three pages** — Porsche and Park, fold-then-rise flip, drag / scroll / tilt.
3. **Make a post** — headline banner, four themes, music switch, PNG, 8s WebM, 1:1 and 9:16.

## Stack

- **Bun** — repo runtime and installer. `bunfig.toml` sets `minimumReleaseAge = 259200` before install.
- **Vite + React 19 + TypeScript** (`bunx create-vite --template react-ts`) — one screen, no router. The paper world itself is the kit's JS modules, which Vite bundles against `three@0.187.0` (the version the kit is written for).
- **Tailwind v4 + shadcn/ui (base-nova)** — the control dock only. The diorama is Three.js, not a component library.
- **Papercraft lib + popup-3d harness** — prebuilt paper material, hinges, prints, lens, flaps, felt piano, and life. Scenes call that API with original outlines.
- **MediaRecorder + canvas PNG** — no encoder dependency. The harness keeps the drawing buffer.

## Tests / hooks

`bun test` for headline cleaning (blank fallback, length cap). `bun run build` is `tsc -b && vite build`. Lint is oxlint. No extra git hooks.

## Deferred and why

- Audio mixed into the WebM — the request is a canvas recording; the tab already plays music.
- A walking hero — the pages are dioramas, and a puppet would crowd the dogs and the car.
- More pages — three already cover snow, the car, and the park.
- Caching every theme's GPU scene — a rebuild is one page of prints, hidden by the fold.

## Layout

- `src/vendor/papercraft/` — MIT lib + harness (mount, `setFrame`, `drop`, `dispose` only).
- `src/world/` — themes, pieces, three scene builders, engine, music, capture.
- `src/components/` — stage, control dock, WebGL notice, shadcn ui.
- `src/App.tsx` — wires dock state to the stage.

## Re-evaluate after the first slice

If the Aspen build is slow (the kit warns past several seconds), share pine prints and lower `res` on far sails before adding the other pages. If the lens is too heavy on a phone, drop DOF taps. Judge the dogs and the car in a screenshot before polishing the dock.
