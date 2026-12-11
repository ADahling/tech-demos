/** Static registry of the scanned worlds the gallery can travel between. */

export interface WorldCredit {
  title: string
  author: string
  sourceUrl: string
  license: string
  licenseUrl: string
}

export interface WorldDef {
  id: WorldId
  name: string
  /** Short flavor line shown in the HUD. */
  tagline: string
  url: string
  /** Sky/background color of the world. */
  background: number
  /** Accent used for this world's portal rim glow. */
  portalColor: number
  /**
   * Rotation (radians, applied as mesh.rotation XYZ) that turns the file's
   * native axes into Y-up for display. Standard 3DGS captures are +Y down.
   */
  rotation?: [number, number, number]
  /**
   * Optional spawn override in *normalized* scene space: offsets from the
   * scene center in units of the scene radius. Auto-framing is used when
   * absent.
   */
  spawn?: { offset: [number, number, number]; look?: [number, number, number] }
  /**
   * Quantile trimmed from each end of the splat distribution when framing
   * (default 0.02). Outdoor scans need more: they carry wide halos of sparse
   * surroundings.
   */
  trim?: number
  /** Spawn distance from the scene center, in scene radii (default 0.85). */
  spawnDistance?: number
  /** Cap on spherical-harmonics decoding, to keep GPU memory friendly. */
  maxSh: number
  credit: WorldCredit
}

export type WorldId = "junkshop" | "lizard" | "raccoons"

export const WORLD_ORDER: WorldId[] = ["junkshop", "lizard", "raccoons"]

/**
 * Scenes are fetched from commit-pinned raw.githubusercontent.com URLs, which
 * send `access-control-allow-origin: *`, so nothing heavy lives in this repo
 * and the GitHub Pages bundle stays small.
 */
const GSL_COMMIT = "36731fda476ac7b050b6419ba9e40fc3cdb476b7"
const SPZ_COMMIT = "467602e5fb483717f1b83a7cc3b63a11d1f1b6ab"

export const WORLDS: Record<WorldId, WorldDef> = {
  junkshop: {
    id: "junkshop",
    name: "Junk Shop",
    tagline: "a cluttered little shop of wonders",
    url: `https://raw.githubusercontent.com/WilliamLiu-1997/Gaussian-Splat-Lite/${GSL_COMMIT}/examples/JunkShop-SH3.sog`,
    background: 0x141a24,
    portalColor: 0x6fd3ff,
    rotation: [Math.PI, 0, 0],
    maxSh: 2,
    credit: {
      title: "Junk Shop",
      author: "Alex Treviño (original concept by Anaïs Maamar)",
      sourceUrl: "https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite",
      license: "CC BY 4.0 (scene); bundled with the Apache-2.0 library repo",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
  lizard: {
    id: "lizard",
    name: "Horned Lizard",
    tagline: "a museum friend frozen mid-strut",
    url: `https://raw.githubusercontent.com/nianticlabs/spz/${SPZ_COMMIT}/samples/hornedlizard.spz`,
    background: 0x1c1420,
    portalColor: 0xffb46f,
    trim: 0.07,
    spawnDistance: 0.5,
    maxSh: 2,
    credit: {
      title: "Horned Lizard",
      author: "Niantic Labs (spz sample)",
      sourceUrl: "https://github.com/nianticlabs/spz",
      license: "MIT",
      licenseUrl: "https://github.com/nianticlabs/spz/blob/main/LICENSE",
    },
  },
  raccoons: {
    id: "raccoons",
    name: "Raccoon Family",
    tagline: "a bandit family holding very still",
    url: `https://raw.githubusercontent.com/nianticlabs/spz/${SPZ_COMMIT}/samples/racoonfamily.spz`,
    background: 0x101c16,
    portalColor: 0xa0ff8f,
    trim: 0.07,
    spawnDistance: 0.5,
    maxSh: 2,
    credit: {
      title: "Raccoon Family",
      author: "Niantic Labs (spz sample)",
      sourceUrl: "https://github.com/nianticlabs/spz",
      license: "MIT",
      licenseUrl: "https://github.com/nianticlabs/spz/blob/main/LICENSE",
    },
  },
}

/** The two travel destinations reachable from a world, in portal order. */
export function destinationsOf(id: WorldId): [WorldId, WorldId] {
  const others = WORLD_ORDER.filter((w) => w !== id)
  return [others[0], others[1]]
}
