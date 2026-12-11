import path from "node:path"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { litematteRuntime } from "./runtime-plugin.ts"

// BASE_PATH is set by the Pages workflow (/tech-demos/litematte-backdrop-booth/).
// The workflow also passes --base, which wins; both produce the same value.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss(), litematteRuntime()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
})
