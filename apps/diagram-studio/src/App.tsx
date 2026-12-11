import { Download, FileCode2, RotateCcw } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { BrandPanel } from "@/components/BrandPanel"
import { DiagramCanvas } from "@/components/DiagramCanvas"
import { EditorPanel } from "@/components/EditorPanel"
import { PlainWords } from "@/components/PlainWords"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { downloadHtml, downloadSvg } from "@/lib/export"
import { DIAGRAM_TYPES, presetFor, type DiagramType, type Doc } from "@/lib/model"
import { DEFAULT_BRAND, makeSkin, type Brand } from "@/lib/tokens"

function initialDocs(): Record<DiagramType, Doc> {
  return Object.fromEntries(DIAGRAM_TYPES.map((t) => [t.id, presetFor(t.id)])) as Record<DiagramType, Doc>
}

export default function App() {
  const [docs, setDocs] = useState<Record<DiagramType, Doc>>(initialDocs)
  const [type, setType] = useState<DiagramType>("quadrant")
  const [brand, setBrand] = useState<Brand>(DEFAULT_BRAND)
  const canvasRef = useRef<HTMLDivElement>(null)

  const doc = docs[type]
  const skin = useMemo(() => makeSkin(brand), [brand])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", brand.mode === "dark")
  }, [brand.mode])

  const setDoc = (next: Doc) => {
    setDocs((prev) => ({ ...prev, [next.type]: next }))
    setType(next.type)
  }

  const typeName = DIAGRAM_TYPES.find((t) => t.id === type)?.name ?? type
  const exportSvgEl = () => canvasRef.current?.querySelector("svg") ?? null

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b px-4">
        <span className="font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
          Diagram Studio
        </span>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          editorial diagrams, in the style of{" "}
          <a
            className="underline underline-offset-2 hover:text-foreground"
            href="https://github.com/cathrynlavery/diagram-design"
            target="_blank"
            rel="noreferrer"
          >
            diagram-design
          </a>
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const svg = exportSvgEl()
              if (svg) downloadSvg(svg, doc.title, skin)
            }}
          >
            <Download /> SVG
          </Button>
          <Button
            size="sm"
            onClick={() => {
              const svg = exportSvgEl()
              if (svg) downloadHtml(svg, doc.title, `${typeName} · Diagram Design`, skin)
            }}
          >
            <FileCode2 /> HTML
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* type picker */}
        <aside className="hidden w-52 shrink-0 flex-col border-r md:flex">
          <p className="px-4 pt-4 pb-2 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Diagram type
          </p>
          <nav className="flex flex-col gap-0.5 px-2">
            {DIAGRAM_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={`rounded-lg px-2 py-1.5 text-left transition-colors ${
                  t.id === type ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                }`}
              >
                <span className="block text-sm font-medium">{t.name}</span>
                <span className="block text-[11px] text-muted-foreground">{t.blurb}</span>
              </button>
            ))}
          </nav>
          <div className="mt-auto p-3 text-[11px] leading-relaxed text-muted-foreground">
            7 of the skill's 54 types. One accent, no shadows, everything on a 4px grid.
          </div>
        </aside>

        {/* canvas */}
        <main className="min-w-0 flex-1">
          <DiagramCanvas ref={canvasRef} doc={doc} skin={skin} />
        </main>

        {/* editor */}
        <aside className="flex w-full max-w-[340px] shrink-0 flex-col border-l md:w-[340px]">
          <Tabs defaultValue="content" className="flex min-h-0 flex-1 flex-col gap-0">
            <div className="flex items-center gap-1 border-b px-3 py-2">
              <TabsList>
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="words">Plain words</TabsTrigger>
                <TabsTrigger value="brand">Brand</TabsTrigger>
              </TabsList>
              <Button
                variant="ghost"
                size="icon-sm"
                className="ml-auto text-muted-foreground"
                title="Reset this diagram to its example"
                aria-label="Reset this diagram to its example"
                onClick={() => setDocs((prev) => ({ ...prev, [type]: presetFor(type) }))}
              >
                <RotateCcw />
              </Button>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="p-3">
                <TabsContent value="content">
                  <EditorPanel doc={doc} onChange={setDoc} />
                </TabsContent>
                <TabsContent value="words">
                  <PlainWords currentType={type} onParsed={setDoc} />
                </TabsContent>
                <TabsContent value="brand">
                  <BrandPanel brand={brand} onChange={setBrand} />
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
          <Separator />
          <p className="p-3 text-[10px] leading-relaxed text-muted-foreground">
            Style adapted from{" "}
            <a
              className="underline underline-offset-2"
              href="https://github.com/cathrynlavery/diagram-design"
              target="_blank"
              rel="noreferrer"
            >
              cathrynlavery/diagram-design
            </a>{" "}
            (MIT) · fully client-side · single-file downloads (webfonts load from Google Fonts, like the skill's default)
          </p>
        </aside>
      </div>
    </div>
  )
}
