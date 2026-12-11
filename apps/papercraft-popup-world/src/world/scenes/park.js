import * as P2 from "../../vendor/papercraft/lib/paperkit-2d.js"
import {
  addButterflies,
  bannerController,
  placeBench,
  placeFlower,
  placeFrenchie,
  placePorscheCard,
  placeSign,
  placeTree,
  treePrints,
} from "../pieces.js"

export function buildPark(H, theme, headline) {
  H.printGround((t) => {
    t.washes([theme.grass, theme.grassDeep, theme.leaf])
    const path = (z) => Math.sin(z * 0.28) * 1.7
    t.torn(t.band(path, () => 0.7, -14, 8), theme.path, P2.rgba(theme.cream, 0.9))
  }, { ppu: 12, seed: 44 })

  const trees = treePrints(H, theme)
  placeTree(H, trees, -7.2, -6.5, 1.15)
  placeTree(H, trees, 6.8, -7.2, 1.3)
  placeTree(H, trees, 2.4, -10, 0.85)
  placeFrenchie(H, theme, "turbo", -0.2, -1.2, 1.05)
  placeFrenchie(H, theme, "cream", 1.9, -2.4, 0.9)
  placeFrenchie(H, theme, "brindle", -2.2, -2.7, 0.92)
  const blooms = [
    [-3.6, -0.6, 0.9, false], [2.8, -0.4, 0.85, true], [-1.2, -3.6, 0.7, false],
    [4.2, -3.2, 0.95, true], [0.6, -4.4, 0.75, false], [-5.2, -3.8, 0.8, true],
  ]
  for (const [x, z, s, gold] of blooms) placeFlower(H, theme, x, z, s, gold)
  placeBench(H, theme, 4.6, -1.3)
  placePorscheCard(H, theme, -4.6, -4.8, 0.72)
  placeSign(H, theme, "PARK", 6.4, 1.1)
  addButterflies(H, theme)
  return { banner: bannerController(H, theme, headline, { x: -6.4, z: 0.15, yaw: 0.2 }) }
}
