export type SceneId = "aspen" | "porsche" | "park"
export type ThemeId = "dahling" | "cream" | "black" | "holiday"
export type FrameId = "stage" | "square" | "reel"

export type SceneMeta = {
  id: SceneId
  index: string
  title: string
  headline: string
  blurb: string
}

export const SCENES: SceneMeta[] = [
  { id: "aspen", index: "01", title: "Aspen Snow Day", headline: "Dahling Dreams", blurb: "Pines, a cabin, three Frenchies in the snow." },
  { id: "porsche", index: "02", title: "Pink Porsche Drive", headline: "Hot pink, always", blurb: "A paper 911 on a cream-edged road." },
  { id: "park", index: "03", title: "Frenchie Park", headline: "Turbo & company", blurb: "Lawn, flowers, and the dogs off-leash." },
]

export const THEME_CHOICES: { id: ThemeId; label: string; swatch: string }[] = [
  { id: "dahling", label: "Dahling pink", swatch: "#ff3ea5" },
  { id: "cream", label: "Cream", swatch: "#f3e6d0" },
  { id: "black", label: "Black", swatch: "#1c1418" },
  { id: "holiday", label: "Holiday", swatch: "#8e2d3a" },
]

export function sceneById(id: SceneId): SceneMeta {
  switch (id) {
    case "aspen":
      return SCENES[0]
    case "porsche":
      return SCENES[1]
    case "park":
      return SCENES[2]
    default: {
      const neverScene: never = id
      return neverScene
    }
  }
}
