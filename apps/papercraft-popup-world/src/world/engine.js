import { createHarness } from "../vendor/papercraft/harness.js"
import { buildScene } from "./scenes/index.js"
import { themeById } from "./themes.js"

let fontReady = null

function waitForFont() {
  if (!fontReady) {
    fontReady = (async () => {
      if (!document.fonts?.load) return
      try {
        await Promise.race([
          document.fonts.load('italic 64px "Instrument Serif"'),
          new Promise((resolve) => setTimeout(resolve, 700)),
        ])
      } catch {
        // Georgia is the next face in the banner stack.
      }
    })()
  }
  return fontReady
}

export function webglAvailable() {
  try {
    const canvas = document.createElement("canvas")
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"))
  } catch {
    return false
  }
}

function frameSize(mode) {
  if (mode === "square") return [1080, 1080]
  if (mode === "reel") return [1080, 1920]
  return null
}

export async function mountWorld(el, { sceneId, themeId, headline, frame }) {
  await waitForFont()
  const theme = themeById(themeId)
  const small = Math.min(el.clientWidth || 800, el.clientHeight || 600) < 760
  const H = createHarness({
    mount: el,
    bounds: { x0: -36, x1: 36, z0: -38, z1: 22 },
    ground: theme.ground,
    stock: theme.stock,
    autoOpen: true,
    crossTurn: 30,
    size: frameSize(frame),
    view: { pitch: 48, dist: small ? 46 : 54, fov: 27, target: [0.35, 1.45, -2.2] },
    focus: [0.2, 1.55, -1.6],
    subject: [0.2, -1.6],
    light: {
      key: theme.key,
      keyIntensity: theme.ki,
      keyDir: [-0.82, 1.05, 0.42],
      fill: theme.fill,
      fillIntensity: theme.fi,
      fillDir: [0.4, 0.55, 0.85],
      sky: theme.sky,
      ground: theme.skyGround,
      skyIntensity: 0.42,
      leak: theme.shadow,
      softness: 0.3,
      maxPenumbra: 1.15,
      shadowExtent: 42,
      mapSize: small ? 1024 : 2048,
    },
    lens: {
      haze: theme.haze,
      hazeAmount: theme.hazeAmount,
      hazeStart: 30,
      hazeEnd: 92,
      focusBand: 0.28,
      ramp: 0.28,
      maxBlur: small ? 8 : 13,
      exposure: theme.exposure,
      saturation: theme.saturation,
      tint: theme.tint,
      vignette: theme.vignette,
      vignetteColor: theme.vignetteColor,
      shadowTint: theme.shadowTint,
      contrast: 1.12,
    },
  })
  const page = buildScene(H, sceneId, theme, headline)
  H.start()
  let replayTimer = 0
  return {
    view: H.view,
    canvas: H.renderer.domElement,
    setFrame(mode) {
      H.setFrame(frameSize(mode))
    },
    setHeadline(text) {
      page.banner.retitle(text)
    },
    replay() {
      window.clearTimeout(replayTimer)
      H.setOpen(false)
      replayTimer = window.setTimeout(() => H.setOpen(true), 1600)
    },
    dispose() {
      window.clearTimeout(replayTimer)
      H.dispose()
    },
  }
}
