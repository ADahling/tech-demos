import type { PlanBlock } from "./types"

/**
 * Split markdown into line-tracked blocks, like Plannotator's block model:
 * each block knows the 1-based source lines it spans, so annotations can be
 * labeled "(line 12)" / "(lines 5–8)" in the feedback export.
 *
 * Grouping rules (deliberately simple):
 * - fenced code blocks (``` / ~~~) are one block, fences included
 * - a heading line is its own block
 * - horizontal rules are their own block
 * - contiguous list / blockquote / table lines group into one block
 * - paragraphs run until a blank line or a structural line
 */
export function parsePlanBlocks(markdown: string): PlanBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n")
  const blocks: PlanBlock[] = []
  let i = 0
  let blockIndex = 0

  const push = (startLine: number, endLine: number, blockLines: string[]) => {
    blocks.push({
      id: `block-${blockIndex++}`,
      startLine,
      endLine,
      markdown: blockLines.join("\n"),
    })
  }

  const isBlank = (s: string) => s.trim() === ""
  const isHeading = (s: string) => /^#{1,6}\s/.test(s)
  const isFence = (s: string) => /^(```|~~~)/.test(s.trimStart())
  const isRule = (s: string) => /^ {0,3}(-{3,}|\*{3,}|_{3,})\s*$/.test(s)
  const isListItem = (s: string) => /^\s*([-+*]|\d+[.)])\s/.test(s)
  const isQuote = (s: string) => /^\s*>/.test(s)
  const isTableRow = (s: string) => /^\s*\|/.test(s)

  while (i < lines.length) {
    const line = lines[i]
    if (isBlank(line)) {
      i++
      continue
    }

    if (isFence(line)) {
      const fence = line.trimStart().startsWith("```") ? "```" : "~~~"
      const start = i
      i++
      while (i < lines.length && !lines[i].trimStart().startsWith(fence)) i++
      if (i < lines.length) i++ // closing fence
      push(start + 1, i, lines.slice(start, i))
      continue
    }

    if (isHeading(line) || isRule(line)) {
      push(i + 1, i + 1, [line])
      i++
      continue
    }

    if (isListItem(line)) {
      const start = i
      i++
      // continuation: more items, indented continuations, or single blank
      // lines followed by an indented line (loose lists)
      while (i < lines.length) {
        const l = lines[i]
        if (isListItem(l) || (!isBlank(l) && /^\s{2,}/.test(l))) {
          i++
        } else if (
          isBlank(l) &&
          i + 1 < lines.length &&
          (isListItem(lines[i + 1]) || /^\s{2,}\S/.test(lines[i + 1]))
        ) {
          i++
        } else {
          break
        }
      }
      push(start + 1, i, lines.slice(start, i))
      continue
    }

    if (isQuote(line) || isTableRow(line)) {
      const matcher = isQuote(line) ? isQuote : isTableRow
      const start = i
      i++
      while (i < lines.length && matcher(lines[i])) i++
      push(start + 1, i, lines.slice(start, i))
      continue
    }

    // paragraph
    const start = i
    i++
    while (
      i < lines.length &&
      !isBlank(lines[i]) &&
      !isHeading(lines[i]) &&
      !isFence(lines[i]) &&
      !isRule(lines[i]) &&
      !isListItem(lines[i]) &&
      !isQuote(lines[i]) &&
      !isTableRow(lines[i])
    ) {
      i++
    }
    push(start + 1, i, lines.slice(start, i))
  }

  return blocks
}

/** First `#` heading of the plan, or a fallback. */
export function planTitle(markdown: string): string {
  const m = markdown.match(/^#\s+(.+)$/m)
  return m ? m[1].trim() : "Untitled plan"
}

/**
 * The 1-based source lines a selected snippet covers inside a block, when it
 * can be located unambiguously in the block's markdown — mirroring upstream's
 * quoteLinesInContent, which falls back to the block's whole span otherwise.
 */
export function snippetLines(
  block: PlanBlock,
  snippet: string,
): { first: number; last: number } | null {
  if (!snippet) return null
  const content = block.markdown
  const start = content.indexOf(snippet)
  if (start < 0 || content.indexOf(snippet, start + 1) !== -1) return null
  let first = block.startLine
  for (let i = content.indexOf("\n"); i !== -1 && i < start; i = content.indexOf("\n", i + 1)) first++
  let last = first
  for (let i = content.indexOf("\n", start); i !== -1 && i < start + snippet.length - 1; i = content.indexOf("\n", i + 1)) last++
  return { first, last }
}
