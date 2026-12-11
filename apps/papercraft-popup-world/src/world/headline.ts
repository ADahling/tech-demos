export const HEADLINE_MAX = 42

const FALLBACK = "Dahling Dreams"

/** Collapse whitespace and cap the banner line. A blank field keeps the title. */
export function cleanHeadline(raw: string): string {
  const collapsed = raw.replace(/\s+/g, " ").trim()
  if (!collapsed) return FALLBACK
  return Array.from(collapsed).slice(0, HEADLINE_MAX).join("")
}
