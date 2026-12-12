import { cpSync, createReadStream, existsSync, mkdirSync, statSync } from "node:fs"
import path from "node:path"
import type { IncomingMessage, ServerResponse } from "node:http"
import type { Plugin, ResolvedConfig } from "vite"

const WASM_FILES = ["ort-wasm-simd.wasm", "ort-wasm.wasm"] as const

function contentType(file: string): string {
  if (file.endsWith(".wasm")) return "application/wasm"
  if (file.endsWith(".json")) return "application/json"
  if (file.endsWith(".onnx")) return "application/octet-stream"
  return "application/octet-stream"
}

function inside(root: string, candidate: string): boolean {
  const base = path.resolve(root)
  const file = path.resolve(candidate)
  return file === base || file.startsWith(base + path.sep)
}

/**
 * Serves Depth Anything weights and the non-threaded ONNX Runtime WASM from
 * `/runtime/` under Vite's base. GitHub Pages does not send the headers
 * threaded WASM needs, so only the single-thread SIMD build is copied.
 */
export function depthRuntime(): Plugin {
  let config: ResolvedConfig
  let modelDir = ""
  let wasmDir = ""

  function resolveRuntime(rel: string): string | null {
    const clean = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "")
    if (clean.startsWith("models/") || clean.startsWith(`models${path.sep}`)) {
      const file = path.resolve(modelDir, clean.slice("models/".length))
      if (!inside(modelDir, file) || !existsSync(file) || !statSync(file).isFile()) return null
      return file
    }
    if (clean.startsWith("ort/") || clean.startsWith(`ort${path.sep}`)) {
      const name = path.basename(clean)
      if (!(WASM_FILES as readonly string[]).includes(name)) return null
      const file = path.join(wasmDir, name)
      if (!existsSync(file) || !statSync(file).isFile()) return null
      return file
    }
    return null
  }

  function serve(req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void): void {
    const url = req.url?.split("?")[0] ?? ""
    const marker = "/runtime/"
    const at = url.indexOf(marker)
    if (at === -1) {
      next()
      return
    }
    const file = resolveRuntime(url.slice(at + marker.length))
    if (!file) {
      next()
      return
    }
    res.statusCode = 200
    res.setHeader("Content-Type", contentType(file))
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable")
    createReadStream(file).pipe(res)
  }

  return {
    name: "depth-runtime",
    configResolved(resolved) {
      config = resolved
      const root = resolved.root
      modelDir = path.join(root, "vendor/depth-anything")
      wasmDir = path.join(root, "node_modules/onnxruntime-web/dist")
      if (!existsSync(path.join(modelDir, "depth-anything-v2-small/onnx/model_quantized.onnx"))) {
        throw new Error("Depth Anything weights are missing from vendor/depth-anything.")
      }
      if (!existsSync(path.join(wasmDir, "ort-wasm-simd.wasm"))) {
        throw new Error("onnxruntime-web SIMD wasm is missing. Run bun install.")
      }
    },
    configureServer(server) {
      server.middlewares.use(serve)
    },
    configurePreviewServer(server) {
      server.middlewares.use(serve)
    },
    closeBundle() {
      const out = path.resolve(config.root, config.build.outDir, "runtime")
      mkdirSync(path.join(out, "models"), { recursive: true })
      cpSync(modelDir, path.join(out, "models"), { recursive: true })
      const ortOut = path.join(out, "ort")
      mkdirSync(ortOut, { recursive: true })
      for (const name of WASM_FILES) {
        cpSync(path.join(wasmDir, name), path.join(ortOut, name))
      }
    },
  }
}
