/**
 * Annotation model mirroring Plannotator's plan-review types
 * (packages/ui/types.ts upstream). Upstream `AnnotationType` is the enum
 * DELETION | COMMENT | GLOBAL_COMMENT; this playground adds REPLACEMENT as
 * the annotation form of upstream's "direct edit" (see export.ts).
 *
 * Field names match upstream where they exist — including the verbatim
 * `createdA` timestamp field.
 */
export type AnnotationType =
  | "DELETION"
  | "REPLACEMENT"
  | "COMMENT"
  | "GLOBAL_COMMENT"

/** One contiguous highlighted stretch inside a single rendered block. */
export interface AnnotationSegment {
  blockId: string
  /** Start offset into the block's rendered text content. */
  start: number
  /** End offset (exclusive) into the block's rendered text content. */
  end: number
  /** The rendered text this segment covers. */
  text: string
}

export interface Annotation {
  id: string
  type: AnnotationType
  /** First covered block — upstream's anchor block. Empty for globals. */
  blockId: string
  startOffset: number
  endOffset: number
  /** The text that was selected (upstream name). Empty for globals. */
  originalText: string
  /** Comment body (COMMENT / GLOBAL_COMMENT) or replacement text (REPLACEMENT). */
  text?: string
  /** Creation timestamp — field name is verbatim from upstream. */
  createdA: number
  /** Playground anchor detail: per-block highlight segments. */
  segments: AnnotationSegment[]
}

export interface PlanBlock {
  id: string
  /** 1-based line of the block's first source line. */
  startLine: number
  /** 1-based line of the block's last source line. */
  endLine: number
  /** The block's raw markdown source. */
  markdown: string
}
