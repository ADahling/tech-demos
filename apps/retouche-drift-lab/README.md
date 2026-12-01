# Retouche Drift Lab

A tiny "Dahling Digital" studio dashboard with design drift planted on purpose, built to demo **Retouche**.

## What Retouche is

[Retouche](https://retouche.dev) is a dev-only React overlay by **Damien Schneider** ([repo](https://github.com/damien-schneider/retouche), [site](https://retouche.dev), [announcement on X](https://x.com/damien_schneid/status/2126390412369891677)). It puts a dot on every element where a call site overrides the typography of a design-system component, and on every nested corner whose radius doesn't follow the curve of its container. Clicking a dot shows which properties the override changes, what it replaced, and the code behind it — then the developer decides, override by override, whether to fix the call site or allow it. Installed here as the published [`retouche-dev`](https://www.npmjs.com/package/retouche-dev) npm package (no source copied).

## What the demo shows

A single-page dashboard (stats cards, activity feed, pricing tile, client list) built on shadcn/ui components, with drift planted at call sites:

| # | Drift | Where |
|---|-------|-------|
| 1 | `text-[19px] font-light` on `CardTitle` | MRR stat card |
| 2 | `text-[13px] tracking-[0.18em] uppercase` on `Button` | Pricing CTA |
| 3 | `text-[#b45f06]` on `Badge` | Third client row |
| 4 | `font-semibold text-foreground` on `CardDescription` | Pricing subtitle |
| 5 | `text-4xl leading-none tracking-tight` on `CardTitle` | Pricing price — **the fixable one** |
| 6 | `rounded-xl` (14px) surface sitting 8px inside a `rounded-xl` frame — should be ~6px (outer minus gap) | Revenue chart |
| 7 | `rounded-lg` (10px) note sitting 6px inside a `rounded-lg` wrapper — should be ~4px (outer minus gap) | Pricing banner |

Retouche pins each of these. The **"Apply fix"** switch in the header resolves drift #5 the right way: the display sizing becomes a real `size="display"` cva variant on `CardTitle`, so the call-site override — and its pin — disappears. The rest stay pinned on purpose: reviewing them one by one is the point of the tool.

`retouche.config.ts` watches the components that own typography in this design system: `Button`, `Badge`, `CardTitle`, `CardDescription`. Layout primitives (`Card`, `CardHeader`, `CardContent`, `CardFooter`, `Switch`, `Separator`) are left out — they don't style their own text.

## How to run

```sh
bun install
bun dev        # http://localhost:5173
```

Open the app, and the Retouche bar appears with a pin count. Click any dot to see the override, what it replaced, and the call-site code. Flip "Apply fix" to watch pin #5 disappear.

## Showing the overlay on a hosted demo

Retouche is dev-only by design: `<Retouche>` renders nothing in production builds, `retouche-dev/instrument` installs nothing in production, and the overlay shows only on `localhost` (and friends). A static production deploy therefore **cannot** show the overlay — that's a feature of the tool, not a gap in this demo. The documented way to show the overlay is:

```sh
bun run demo   # runs the Vite dev server — same as bun dev
```

i.e. host the dev server (or run it locally) and open it on `localhost`. The package has no build mode that keeps the overlay enabled in a production bundle, so the screenshots and recording in the PR stand in for a hosted overlay.

## Notes

- `bunfig.toml` enforces `minimumReleaseAge = 259200` (3 days). `retouche-dev@0.1.3` was 2 days old at build time, so Bun resolved to `0.1.2` (4 days old) — the gate stayed on, no exemption needed.
- shadcn/ui was initialized with the **nova** preset (neutral base color, Lucide/Geist) — the CLI's most minimal preset; there is no preset literally named "minimalist".
