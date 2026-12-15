import { describe, expect, test } from "bun:test"
import { buildComposition } from "./composition"
import { DURATION_SECONDS, TURBO_HANDLE, type CompositionAssets, type PromoDraft } from "./types"

const assets: CompositionAssets = {
  runtimeUrl: "https://example.test/hyperframe.runtime.iife.js",
  gsapUrl: "https://example.test/gsap.min.js",
  playfairUrl: "https://example.test/playfair.woff2",
  playfairItalicUrl: "https://example.test/playfair-italic.woff2",
  geistUrl: "https://example.test/geist.woff2",
  badgeUrl: "https://example.test/turbo-badge.png",
}

const draft: PromoDraft = {
  headline: "Dahling Digital",
  tagline: "Pretty on purpose.",
  photoUrl: "https://example.test/turbo.jpg",
  style: "luxe",
  format: "story",
  watermark: false,
}

describe("buildComposition", () => {
  test("follows the HyperFrames clip contract", () => {
    const html = buildComposition(draft, assets)
    expect(html).toContain('data-composition-id="promo"')
    expect(html).toContain('data-width="1080"')
    expect(html).toContain('data-height="1920"')
    expect(html).toContain(`data-duration="${DURATION_SECONDS}"`)
    expect(html).toContain('data-start="0"')
    expect(html).toContain('data-track-index="0"')
    expect(html).toContain("window.__timelines.promo")
    expect(html).toContain("paused: true")
    expect(html).toContain("hyperframe.runtime.iife.js")
    expect(html).toContain("gsap.min.js")
    expect(html.match(/class="clip"/g)?.length).toBe(1)
    expect(html).toContain("Dahling Digital")
    expect(html).toContain("Pretty on purpose.")
  })

  test("lays out each frame size", () => {
    expect(buildComposition({ ...draft, format: "square" }, assets)).toContain('data-height="1080"')
    expect(buildComposition({ ...draft, format: "square" }, assets)).toContain("layout-square")
    const wide = buildComposition({ ...draft, format: "wide" }, assets)
    expect(wide).toContain('data-width="1920"')
    expect(wide).toContain('data-height="1080"')
    expect(wide).toContain("layout-wide")
  })

  test("gives each style its own motion", () => {
    const luxe = buildComposition(draft, assets)
    const playful = buildComposition({ ...draft, style: "playful" }, assets)
    const bold = buildComposition({ ...draft, style: "bold" }, assets)
    expect(luxe).toContain("look-luxe")
    expect(luxe).toContain('id="rule"')
    expect(luxe).not.toContain('class="confetti"')
    expect(playful).toContain("look-playful")
    expect(playful).toContain('class="confetti"')
    expect(playful).toContain("back.out(1.8)")
    expect(bold).toContain("look-bold")
    expect(bold).toContain("sting-bar")
    expect(bold).toContain("power4.inOut")
    expect(bold).not.toContain('class="confetti"')
  })

  test("keeps the watermark off unless asked", () => {
    expect(buildComposition(draft, assets)).not.toContain(TURBO_HANDLE)
    const marked = buildComposition({ ...draft, watermark: true }, assets)
    expect(marked).toContain(TURBO_HANDLE)
    expect(marked).toContain("turbo-badge.png")
  })

  test("escapes text so it cannot break the timeline script", () => {
    const html = buildComposition(
      {
        ...draft,
        headline: `</h1><img src=x onerror=alert(1)>`,
        tagline: `");alert(1);//`,
        photoUrl: `https://example.test/a.jpg" onload="alert(1)`,
      },
      assets,
    )
    expect(html).not.toContain("<img src=x")
    expect(html).toContain("&lt;/h1&gt;")
    expect(html).toContain("&lt;img")
    const script = html.slice(html.lastIndexOf("<script>"))
    expect(script).not.toContain("alert(1)")
    expect(html).not.toContain('onload="alert')
  })
})
