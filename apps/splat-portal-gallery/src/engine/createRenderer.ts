import { WebGPURenderer } from "three/webgpu"
import type { Backend } from "./types"

export class UnsupportedError extends Error {}

/**
 * Creates a WebGPU renderer that falls back to WebGL2 by itself, and reports
 * which backend actually came up. Throws UnsupportedError when neither API is
 * available, so the app can show a friendly message.
 */
export async function createRenderer(
  canvas: HTMLCanvasElement,
  forceWebGL: boolean,
): Promise<{ renderer: WebGPURenderer; backend: Backend }> {
  const probe = document.createElement("canvas")
  const hasWebGL2 = probe.getContext("webgl2") !== null
  const hasWebGPU = "gpu" in navigator
  if (!hasWebGL2 && !hasWebGPU) {
    throw new UnsupportedError(
      "This browser has neither WebGPU nor WebGL2, so the splat worlds cannot render here.",
    )
  }

  // Multisampling slows splats down without improving them (per the library
  // docs), hence antialias: false.
  const renderer = new WebGPURenderer({
    canvas,
    antialias: false,
    forceWebGL: forceWebGL || !hasWebGPU,
  })
  try {
    await renderer.init()
  } catch (error) {
    throw new UnsupportedError(
      `The graphics stack failed to start: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  const backendFlags = renderer.backend as unknown as {
    isWebGPUBackend?: boolean
  }
  const backend: Backend = backendFlags.isWebGPUBackend ? "webgpu" : "webgl2"
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  return { renderer, backend }
}
