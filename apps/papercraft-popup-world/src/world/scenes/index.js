import { buildAspen } from "./aspen.js"
import { buildPark } from "./park.js"
import { buildPorsche } from "./porsche.js"

export function buildScene(H, id, theme, headline) {
  switch (id) {
    case "aspen":
      return buildAspen(H, theme, headline)
    case "porsche":
      return buildPorsche(H, theme, headline)
    case "park":
      return buildPark(H, theme, headline)
    default: {
      const unknown = id
      throw new Error(`Unknown page: ${unknown}`)
    }
  }
}
