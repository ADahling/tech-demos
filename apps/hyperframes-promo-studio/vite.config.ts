import { copyFileSync, mkdirSync } from "node:fs"
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

function vendorRuntime(): Plugin {
  const copy = () => {
    const root = import.meta.dirname
    const pub = path.resolve(root, "public")
    mkdirSync(pub, { recursive: true })
    copyFileSync(
      path.resolve(root, "node_modules/@hyperframes/player/dist/hyperframe.runtime.iife.js"),
      path.join(pub, "hyperframe.runtime.iife.js"),
    )
    copyFileSync(
      path.resolve(root, "node_modules/gsap/dist/gsap.min.js"),
      path.join(pub, "gsap.min.js"),
    )
  }

  copy()

  return {
    name: "vendor-hyperframes-runtime",
    buildStart: copy,
    configureServer: copy,
  }
}

export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss(), vendorRuntime()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
})
