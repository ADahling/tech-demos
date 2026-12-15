import geistUrl from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url"
import playfairItalicUrl from "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2?url"
import playfairUrl from "@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2?url"
import type { CompositionAssets } from "./types"

function absolute(url: string): string {
  return new URL(url, window.location.href).href
}

export function studioAssets(): CompositionAssets & { turboUrl: string } {
  const base = import.meta.env.BASE_URL
  return {
    runtimeUrl: absolute(`${base}hyperframe.runtime.iife.js`),
    gsapUrl: absolute(`${base}gsap.min.js`),
    playfairUrl: absolute(playfairUrl),
    playfairItalicUrl: absolute(playfairItalicUrl),
    geistUrl: absolute(geistUrl),
    badgeUrl: absolute(`${base}turbo-badge.png`),
    turboUrl: absolute(`${base}turbo.jpg`),
  }
}
