import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH is set by CI for GitHub Pages (/tech-demos/astryx-studio/);
// local dev and plain builds keep the default root base.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
})
