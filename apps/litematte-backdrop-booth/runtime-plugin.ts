import { cpSync, createReadStream, existsSync, mkdirSync, statSync } from "node:fs"
import path from "node:path"
import type { IncomingMessage, ServerResponse } from "node:http"
import type { Plugin, ResolvedConfig } from "vite"

const WASM_FILES = [
  "tfjs-backend-wasm.wasm",
  "tfjs-backend-wasm-simd.wasm",
  "tfjs-backend-wasm-threaded-simd.wasm",
] as const

const WORKER_FILES = [
  "tfjs-backend-wasm-simd.worker.js",
  "tfjs-backend-wasm-threaded-simd.worker.js",
] as const

function contentType(file: string): string {
  if (file.endsWith(".wasm")) return "application/wasm"
  if (file.endsWith(".json")) return "application/json"
  if (file.endsWith(".js") || file.endsWith(".mjs")) return "text/javascript"
  return "application/octet-stream"
}

function inside(root: string, candidate: string): boolean {
  const base = path.resolve(root)
  const file = path.resolve(candidate)
  return file === base || file.startsWith(base + path.sep)
}

/**
 * Serves LiteMatte's model and the TF.js WASM binaries (plus the worker
 * scripts the threaded build can request) from `/runtime/` under Vite's base.
 * GitHub Pages has no extra headers, so the files have to live next to the app.
 */
export function litematteRuntime(): Plugin {
  let config: ResolvedConfig
  let modelDir = ""
  let wasmDist = ""
  let wasmOut = ""

  function resolveRuntime(rel: string): string | null {
    const clean = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "")
    if (clean.startsWith("model/") || clean.startsWith(`model${path.sep}`)) {
      const file = path.resolve(modelDir, clean.slice("model/".length))
      if (!inside(modelDir, file) || !existsSync(file) || !statSync(file).isFile()) return null
      return file
    }
    if (clean.startsWith("wasm/") || clean.startsWith(`wasm${path.sep}`)) {
      const name = path.basename(clean)
      const fromDist = (WASM_FILES as readonly string[]).includes(name)
      const fromOut = (WORKER_FILES as readonly string[]).includes(name)
      const file = fromDist
        ? path.join(wasmDist, name)
        : fromOut
          ? path.join(wasmOut, name)
          : ""
      if (!file || !existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0) return null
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
    createReadStream(file).pipe(res)
  }

  return {
    name: "litematte-runtime",
    configResolved(resolved) {
      config = resolved
      const root = resolved.root
      modelDir = path.join(root, "node_modules/litematte/model")
      wasmDist = path.join(root, "node_modules/@tensorflow/tfjs-backend-wasm/dist")
      wasmOut = path.join(root, "node_modules/@tensorflow/tfjs-backend-wasm/wasm-out")
      if (!existsSync(modelDir)) {
        throw new Error(
          "litematte model files are missing. Run bun install so vendor/litematte is linked.",
        )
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
      const modelOut = path.join(out, "model")
      mkdirSync(modelOut, { recursive: true })
      cpSync(modelDir, modelOut, { recursive: true })
      const wasmDest = path.join(out, "wasm")
      mkdirSync(wasmDest, { recursive: true })
      for (const name of WASM_FILES) {
        cpSync(path.join(wasmDist, name), path.join(wasmDest, name))
      }
      for (const name of WORKER_FILES) {
        const source = path.join(wasmOut, name)
        if (!existsSync(source) || statSync(source).size === 0) continue
        cpSync(source, path.join(wasmDest, name))
      }
    },
  }
}
