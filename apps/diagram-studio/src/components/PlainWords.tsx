import { Sparkles } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { DiagramType, Doc } from "@/lib/model"
import { EXAMPLES, parsePlainWords } from "@/lib/parser"

export function PlainWords({
  currentType,
  onParsed,
}: {
  currentType: DiagramType
  onParsed: (doc: Doc) => void
}) {
  const [text, setText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const run = (input: string) => {
    const result = parsePlainWords(input, currentType)
    if (result.ok) {
      setError(null)
      onParsed(result.doc)
    } else {
      setError(result.error)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Plain words
      </p>
      <p className="text-xs text-muted-foreground">
        Describe the diagram in one line — parsed right here in your browser, no API key. Start with a
        type word (<span className="font-mono">timeline:</span>, <span className="font-mono">arch:</span>,
        <span className="font-mono"> flow:</span>…) or stay in the current type.
      </p>
      <Textarea
        value={text}
        rows={3}
        placeholder="timeline: 2019 idea, 2021 prototype, 2024 launch!"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            run(text)
          }
        }}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button size="sm" onClick={() => run(text)}>
        <Sparkles /> Draw it
      </Button>
      <p className="mt-2 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Try one
      </p>
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLES.map((ex) => (
          <Button
            key={ex.label}
            variant="outline"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => {
              setText(ex.text)
              run(ex.text)
            }}
          >
            {ex.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
