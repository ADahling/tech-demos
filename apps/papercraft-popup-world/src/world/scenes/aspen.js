import * as P2 from "../../vendor/papercraft/lib/paperkit-2d.js"
import {
  addSnow,
  bannerController,
  pinePrints,
  placeCabin,
  placeDrift,
  placeFrenchie,
  placeMountains,
  placePine,
  placeSign,
} from "../pieces.js"

export function buildAspen(H, theme, headline) {
  H.printGround((t) => {
    t.washes([theme.snow, theme.snowBlue, theme.snowShade])
    const track = (z) => -0.6 + Math.sin(z * 0.32) * 1.5
    t.torn(t.band(track, () => 0.55, -16, 8), theme.path, P2.rgba(theme.cream, 0.85))
    t.drifts((px, py) => {
      t.g.fillStyle = P2.rgba(theme.ink, 0.35)
      t.g.beginPath()
      t.g.ellipse(px, py, 2.6, 1.8, 0.4, 0, Math.PI * 2)
      t.g.fill()
    }, { n: 70, inside: 0.85, outside: 0.01 })
  }, { ppu: 12, seed: 21 })

  placeMountains(H, theme, -7, -16, 2)
  placeMountains(H, theme, 9, -15.5, 6)
  const pines = pinePrints(H, theme)
  const spots = [
    [-9.5, -9, 1.25], [-5.2, -11, 0.95], [0.4, -10, 1.35],
    [6.2, -8.5, 0.9], [10, -12, 1.45], [-3.2, -6.5, 0.75],
    [3.8, -5.2, 1.05], [-11, -4.5, 1.15],
  ]
  spots.forEach(([x, z, s], i) => placePine(H, pines, i, x, z, s))
  placeCabin(H, theme, 5.4, -4.6, -0.4)
  placeFrenchie(H, theme, "turbo", -0.35, -1.15, 1.05)
  placeFrenchie(H, theme, "brindle", -2.35, -2.55, 0.92)
  placeFrenchie(H, theme, "cream", 1.85, -2.7, 0.88)
  placeDrift(H, theme, -4.2, -0.4, 1.1)
  placeDrift(H, theme, 3.2, 0.2, 0.85)
  placeDrift(H, theme, 7.5, -2.2, 1.2)
  placeSign(H, theme, "ASPEN", -6.6, 1.4)
  addSnow(H, 48)
  return { banner: bannerController(H, theme, headline, { x: -6.8, z: -0.15, yaw: 0.18 }) }
}
