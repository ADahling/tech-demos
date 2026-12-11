import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// BASE_PATH is set by the repo's Pages workflow so the static build serves
// from https://<owner>.github.io/<repo>/<slug>/ (the workflow also passes
// --base, which wins; both produce the same value). nedo-web-sim 0.1.0 inlines
// its model weights as data URLs, so no extra asset handling is needed.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    // three/webgpu and WebGPU device setup rely on modern syntax; every
    // WebGPU-capable browser understands es2022+.
    target: "es2022",
  },
})
