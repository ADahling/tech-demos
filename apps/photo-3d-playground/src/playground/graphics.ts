export type GraphicsKind = "webgpu" | "webgl" | "none"

export type GraphicsProbe = {
  kind: GraphicsKind
  /** Software rasterizers (SwiftShader, llvmpipe) get a lighter lighting setup. */
  software: boolean
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))
  } catch {
    return false
  }
}

function softwareRenderer(): boolean {
  try {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl")
    if (!gl) return false
    const ext = gl.getExtension("WEBGL_debug_renderer_info")
    if (!ext) return false
    const info = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)).toLowerCase()
    return info.includes("swiftshader") || info.includes("llvmpipe") || info.includes("software")
  } catch {
    return false
  }
}

export async function probeGraphics(): Promise<GraphicsProbe> {
  const webgl = hasWebGL()
  const software = softwareRenderer()
  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter()
      if (adapter) return { kind: "webgpu", software }
    } catch {
      // Fall through to WebGL.
    }
  }
  if (webgl) return { kind: "webgl", software }
  return { kind: "none", software: false }
}
