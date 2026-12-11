import * as P2 from "../../vendor/papercraft/lib/paperkit-2d.js"
import {
  addSnow,
  bannerController,
  pinePrints,
  placeFrenchie,
  placeMountains,
  placePine,
  placePorscheCard,
  placeSign,
} from "../pieces.js"

export function buildPorsche(H, theme, headline) {
  H.printGround((t) => {
    t.washes([theme.snowBlue, theme.snowShade, theme.snow])
    const road = (z) => 0.35 + Math.sin(z * 0.16) * 0.9
    t.torn(t.band(road, () => 2.15, -20, 10), theme.road, P2.rgba(theme.cream, 0.8))
    t.ribbon(road, 0.1, P2.rgba(theme.cream, 0.45), -20, 10)
  }, { ppu: 12, seed: 33 })

  placeMountains(H, theme, 1, -17, 9)
  const pines = pinePrints(H, theme)
  ;[[-8.5, -8, 1.2], [-6, -12, 0.85], [7.5, -7, 1.3], [9.2, -11, 1.05], [-3.5, -6, 0.7]].forEach(
    ([x, z, s], i) => placePine(H, pines, i, x, z, s),
  )
  placePorscheCard(H, theme, 1.8, -1.8, 1.45)
  placeFrenchie(H, theme, "turbo", -3.1, -0.85, 1.02)
  placeFrenchie(H, theme, "brindle", -3.4, -4.2, 0.78)
  placeSign(H, theme, "911", -6.4, 1.2)
  addSnow(H, 22)
  return { banner: bannerController(H, theme, headline, { x: -6.6, z: -0.2, yaw: 0.12 }) }
}
