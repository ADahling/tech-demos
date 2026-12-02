import { createTwoFilesPatch } from "diff"

import { planTitle, snippetLines } from "./plan"
import type { Annotation, PlanBlock } from "./types"

/**
 * Faithful reimplementation of the feedback packet Plannotator sends back to
 * an agent when a plan is denied. Formats are mirrored from upstream:
 *
 * - entry + document format: packages/ui/utils/parser.ts (exportAnnotations)
 * - deny wrapper: packages/core/feedback-templates.ts (planDenyFeedback)
 * - direct edits: packages/shared/direct-edits.ts (buildDirectEditsSection,
 *   composeFeedbackWithDirectEdits), using the same `diff` function
 *   (createTwoFilesPatch) upstream uses.
 *
 * REPLACEMENT annotations are this playground's UI for upstream's "direct
 * edit": each one is applied to the plan source and exported as the
 * `# Direct Edits` unified diff. A replacement that cannot be located
 * unambiguously in the source falls back to a numbered "Replace this / With:"
 * entry so no feedback is ever dropped (upstream's exports share that
 * never-drop rule).
 */

/** Verbatim upstream deny wrapper (packages/core/feedback-templates.ts). */
export const planDenyFeedback = (
  feedback: string,
  toolName: string = "ExitPlanMode",
): string =>
  `YOUR PLAN WAS NOT APPROVED.\n\nYou MUST revise the plan to address ALL of the feedback below before calling ${toolName} again.\n\nRules:\n- Do not resubmit the same plan unchanged.\n- Do NOT change the plan title (first # heading) unless the user explicitly asks you to.\n\n${feedback || "Plan changes requested"}`

/** Verbatim upstream preamble (packages/shared/direct-edits.ts). */
const DIRECT_EDITS_PREAMBLE =
  "The user edited the document directly. Apply these exact changes — a unified diff against the version you submitted:"

const lineLabel = (
  blocks: PlanBlock[],
  ann: Annotation,
): string | null => {
  if (ann.type === "GLOBAL_COMMENT" || ann.segments.length === 0) return null
  const first = ann.segments[0]
  const last = ann.segments[ann.segments.length - 1]
  const firstBlock = blocks.find((b) => b.id === first.blockId)
  const lastBlock = blocks.find((b) => b.id === last.blockId)
  if (!firstBlock || !lastBlock) return null
  const firstLines = snippetLines(firstBlock, first.text)
  const lastLines = snippetLines(lastBlock, last.text)
  const start = firstLines ? firstLines.first : firstBlock.startLine
  const end = lastLines ? lastLines.last : lastBlock.endLine
  return start === end ? `line ${start}` : `lines ${start}\u2013${end}`
}

const quoteLine = (text: string | undefined): string =>
  typeof text === "string" && text.trim() !== "" ? `> ${text}\n` : ""

export const sortAnnotationsInDocumentOrder = (
  annotations: Annotation[],
  blocks: PlanBlock[],
): Annotation[] => {
  const blockIndex = new Map(blocks.map((b, i) => [b.id, i]))
  const key = (a: Annotation): [number, number, number] =>
    a.type === "GLOBAL_COMMENT" || a.segments.length === 0
      ? [Number.MAX_SAFE_INTEGER, 0, a.createdA]
      : [blockIndex.get(a.segments[0].blockId) ?? 0, a.segments[0].start, a.createdA]
  return [...annotations].sort((a, b) => {
    const [ab, ao, ac] = key(a)
    const [bb, bo, bc] = key(b)
    return ab - bb || ao - bo || ac - bc
  })
}

export interface DirectEditsResult {
  /** The edited plan markdown, or null when no replacement could apply. */
  edited: string | null
  /** The `# Direct Edits` section, or empty string. */
  section: string
  /** Bare unified diff (for the JSON packet), or null. */
  patch: string | null
  /** Ids of REPLACEMENT annotations applied to the source. */
  appliedIds: Set<string>
}

/**
 * Apply REPLACEMENT annotations to the plan source and build the
 * `# Direct Edits` section, mirroring upstream buildDirectEditsSection.
 * Only single-segment replacements whose selected text is located exactly
 * once inside their block's source lines qualify; the rest fall back to
 * numbered entries.
 */
export const buildDirectEdits = (
  base: string,
  blocks: PlanBlock[],
  annotations: Annotation[],
): DirectEditsResult => {
  const source = base.replace(/\r\n?/g, "\n")
  const lines = source.split("\n")
  const lineStart: number[] = [0]
  for (const l of lines) lineStart.push(lineStart[lineStart.length - 1] + l.length + 1)

  const edits: Array<{ id: string; start: number; end: number; text: string }> = []
  for (const ann of annotations) {
    if (ann.type !== "REPLACEMENT" || ann.segments.length !== 1) continue
    const seg = ann.segments[0]
    const block = blocks.find((b) => b.id === seg.blockId)
    if (!block || !seg.text) continue
    const blockStart = lineStart[block.startLine - 1]
    const blockEnd = Math.min(lineStart[block.endLine] ?? source.length, source.length)
    const slice = source.slice(blockStart, blockEnd)
    const at = slice.indexOf(seg.text)
    if (at < 0 || slice.indexOf(seg.text, at + 1) !== -1) continue
    edits.push({
      id: ann.id,
      start: blockStart + at,
      end: blockStart + at + seg.text.length,
      text: ann.text ?? "",
    })
  }

  edits.sort((a, b) => a.start - b.start)
  const appliedIds = new Set<string>()
  let edited = ""
  let cursor = 0
  for (const e of edits) {
    if (e.start < cursor) continue // overlapping edit — falls back to an entry
    edited += source.slice(cursor, e.start) + e.text
    cursor = e.end
    appliedIds.add(e.id)
  }
  edited += source.slice(cursor)

  if (appliedIds.size === 0) {
    return { edited: null, section: "", patch: null, appliedIds }
  }

  const patch = createTwoFilesPatch(
    "plan.md (original)",
    "plan.md (edited)",
    source,
    edited,
    undefined,
    undefined,
    { context: 3 },
  ).trimEnd()

  const section = [
    "# Direct Edits",
    "",
    DIRECT_EDITS_PREAMBLE,
    "",
    "```diff",
    patch,
    "```",
  ].join("\n")

  return { edited, section, patch, appliedIds }
}

/**
 * The numbered-entry export, mirroring upstream exportAnnotations: a
 * `# Plan Feedback` heading, the review sentence, then `## N.` entries with
 * `(line X)` labels, and a trailing `---`.
 */
export const exportAnnotations = (
  blocks: PlanBlock[],
  annotations: Annotation[],
  subject: string = "plan",
  title: string = "Plan Feedback",
): string => {
  if (annotations.length === 0) return "No changes detected."

  const sorted = sortAnnotationsInDocumentOrder(annotations, blocks)
  let output = `# ${title}\n\n`
  output += `I've reviewed this ${subject} and have ${annotations.length} piece${annotations.length > 1 ? "s" : ""} of feedback:\n\n`

  sorted.forEach((ann, index) => {
    output += `## ${index + 1}. `
    const label = lineLabel(blocks, ann)
    if (label) output += `(${label}) `

    switch (ann.type) {
      case "DELETION":
        output += `Remove this\n`
        output += `\`\`\`\n${ann.originalText}\n\`\`\`\n`
        output += `> I don't want this in the ${subject}.\n`
        break

      case "REPLACEMENT":
        // Playground fallback entry for a replacement that could not be
        // applied as a direct edit (upstream has no replacement entry type).
        output += `Replace this\n`
        output += `\`\`\`\n${ann.originalText}\n\`\`\`\n`
        output += `With:\n`
        output += `\`\`\`\n${ann.text ?? ""}\n\`\`\`\n`
        break

      case "COMMENT":
        output += `Feedback on: "${ann.originalText}"\n`
        output += quoteLine(ann.text)
        break

      case "GLOBAL_COMMENT":
        output += `General feedback about the ${subject}\n`
        output += quoteLine(ann.text)
        break

      default: {
        const exhaustive: never = ann.type
        throw new Error(`Unhandled annotation type: ${exhaustive}`)
      }
    }

    output += "\n"
  })

  output += `---\n`
  return output
}

/** Verbatim upstream composition rule (composeFeedbackWithDirectEdits). */
export const composeFeedbackWithDirectEdits = (
  annotationsText: string,
  editsSection: string,
): string => {
  if (!editsSection) return annotationsText
  return annotationsText === "No changes detected."
    ? editsSection
    : `${editsSection}\n\n---\n\n${annotationsText}`
}

export interface FeedbackPacket {
  /** The composed feedback (direct edits + numbered entries). */
  feedback: string
  /** The feedback wrapped in the deny preamble — what the agent reads. */
  wrapped: string
  /** Structured packet for the copyable JSON panel. */
  json: string
}

export const buildFeedbackPacket = (
  planMarkdown: string,
  blocks: PlanBlock[],
  annotations: Annotation[],
): FeedbackPacket => {
  const directEdits = buildDirectEdits(planMarkdown, blocks, annotations)
  const entryAnnotations = annotations.filter(
    (a) => !directEdits.appliedIds.has(a.id),
  )
  const entriesText = exportAnnotations(blocks, entryAnnotations)
  const feedback = composeFeedbackWithDirectEdits(
    entriesText,
    directEdits.section,
  )
  const wrapped = planDenyFeedback(feedback)

  const sorted = sortAnnotationsInDocumentOrder(annotations, blocks)
  const json = JSON.stringify(
    {
      tool: "ExitPlanMode",
      decision: "denied",
      plan: {
        title: planTitle(planMarkdown),
        lines: planMarkdown.replace(/\r\n?/g, "\n").split("\n").length,
      },
      annotations: sorted.map((ann) => ({
        id: ann.id,
        type: ann.type,
        blockId: ann.blockId || null,
        startOffset: ann.startOffset,
        endOffset: ann.endOffset,
        originalText: ann.originalText,
        ...(ann.text !== undefined ? { text: ann.text } : {}),
        createdA: ann.createdA,
        lineLabel: lineLabel(blocks, ann),
        sentAsDirectEdit: directEdits.appliedIds.has(ann.id),
      })),
      directEdits: directEdits.patch ? { patch: directEdits.patch } : null,
      feedback: wrapped,
    },
    null,
    2,
  )

  return { feedback, wrapped, json }
}
