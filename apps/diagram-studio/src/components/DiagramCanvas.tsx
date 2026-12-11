import { forwardRef } from "react"

import { DiagramSvg } from "@/diagrams"
import { DIAGRAM_TYPES, type Doc } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

export const DiagramCanvas = forwardRef<HTMLDivElement, { doc: Doc; skin: Skin }>(
  function DiagramCanvas({ doc, skin }, ref) {
    const typeName = DIAGRAM_TYPES.find((t) => t.id === doc.type)?.name ?? doc.type
    return (
      <div
        className="h-full w-full overflow-auto p-8 lg:p-12 transition-colors"
        style={{ background: skin.paper }}
      >
        <div className="mx-auto max-w-[1200px]">
          <p
            className="mb-2 text-[0.66rem] font-medium uppercase"
            style={{ fontFamily: skin.mono, letterSpacing: "0.18em", color: skin.muted }}
          >
            {typeName} · Diagram Design
          </p>
          <h1
            className="mb-6 text-[clamp(1.5rem,2.4vw+0.75rem,2rem)] leading-[1.15]"
            style={{ fontFamily: skin.serif, letterSpacing: "-0.02em", color: skin.ink, fontWeight: 400 }}
          >
            {doc.title}
          </h1>
          <div ref={ref} className="w-full overflow-x-auto [&_svg]:block [&_svg]:w-full [&_svg]:min-w-[880px]">
            <DiagramSvg doc={doc} skin={skin} />
          </div>
        </div>
      </div>
    )
  },
)
