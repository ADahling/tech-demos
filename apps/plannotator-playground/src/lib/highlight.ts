import type { AnnotationSegment, AnnotationType } from "./types"

export interface HighlightSegment extends AnnotationSegment {
  annId: string
  type: AnnotationType
}

/**
 * Wrap the text range [start, end) of a block's rendered content in
 * `<mark data-ann-id>` elements. Offsets are measured over the block's
 * textContent, which wrapping never changes, so segments can be applied
 * sequentially — including overlapping ones — without invalidating later
 * offsets.
 */
export function applyHighlight(
  root: HTMLElement,
  seg: HighlightSegment,
): void {
  const targets: Array<{ node: Text; start: number; end: number }> = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let offset = 0
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const len = node.data.length
    const s = Math.max(seg.start - offset, 0)
    const e = Math.min(seg.end - offset, len)
    if (s < e) targets.push({ node, start: s, end: e })
    offset += len
  }
  for (const t of targets) {
    const middle = t.start > 0 ? t.node.splitText(t.start) : t.node
    if (t.end - t.start < middle.data.length) middle.splitText(t.end - t.start)
    const mark = document.createElement("mark")
    mark.dataset.annId = seg.annId
    mark.dataset.annType = seg.type
    mark.className = `ann ann-${seg.type.toLowerCase().replace("_", "-")}`
    middle.parentNode?.replaceChild(mark, middle)
    mark.appendChild(middle)
  }
}

/**
 * Text offset of a DOM point within `root`, measured over textContent — the
 * same coordinate space applyHighlight consumes.
 */
export function textOffsetOf(
  root: HTMLElement,
  container: Node,
  offsetInContainer: number,
): number {
  const range = document.createRange()
  range.selectNodeContents(root)
  try {
    range.setEnd(container, offsetInContainer)
  } catch {
    return 0
  }
  return range.toString().length
}
