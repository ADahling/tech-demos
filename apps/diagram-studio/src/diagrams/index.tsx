import { ArchitectureSvg } from "@/diagrams/Architecture"
import { FlowchartSvg } from "@/diagrams/Flowchart"
import { OrgChartSvg } from "@/diagrams/OrgChart"
import { QuadrantSvg } from "@/diagrams/Quadrant"
import { SequenceSvg } from "@/diagrams/Sequence"
import { StepsSvg } from "@/diagrams/Steps"
import { TimelineSvg } from "@/diagrams/Timeline"
import type { Doc } from "@/lib/model"
import type { Skin } from "@/lib/tokens"

export function DiagramSvg({ doc, skin }: { doc: Doc; skin: Skin }) {
  switch (doc.type) {
    case "architecture":
      return <ArchitectureSvg doc={doc} skin={skin} />
    case "quadrant":
      return <QuadrantSvg doc={doc} skin={skin} />
    case "sequence":
      return <SequenceSvg doc={doc} skin={skin} />
    case "timeline":
      return <TimelineSvg doc={doc} skin={skin} />
    case "flowchart":
      return <FlowchartSvg doc={doc} skin={skin} />
    case "org":
      return <OrgChartSvg doc={doc} skin={skin} />
    case "steps":
      return <StepsSvg doc={doc} skin={skin} />
    default: {
      const exhaustive: never = doc
      throw new Error(`unknown doc ${String(exhaustive)}`)
    }
  }
}
