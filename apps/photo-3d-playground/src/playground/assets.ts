/** Root-relative URL that includes Vite's base (`/` locally, the Pages prefix in CI). */
export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`
}

export function absoluteUrl(path: string): string {
  return new URL(publicUrl(path), window.location.href).href
}
