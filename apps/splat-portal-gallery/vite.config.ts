import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const dirname = path.dirname(new URL(import.meta.url).pathname)

// BASE_PATH is set by CI for GitHub Pages (/tech-demos/splat-portal-gallery/);
// local dev and plain builds keep the default root base.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(dirname, "./src"),
    },
  },
  build: {
    // three/webgpu and gaussian-splat-lite use top-level await and modern APIs.
    target: "esnext",
  },
})
