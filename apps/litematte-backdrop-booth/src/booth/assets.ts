/** Root-relative URL that includes Vite's base (`/` locally, the Pages prefix in CI). */
export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`
}

export const modelUrl = publicUrl("runtime/model/")
export const wasmUrl = publicUrl("runtime/wasm/")
export const sampleUrl = publicUrl("sample/reel.mp4")
export const posterUrl = publicUrl("sample/poster.jpg")
