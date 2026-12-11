import { useEffect, useReducer, useRef, useState, type RefObject } from "react"
import { ChevronLeft, ChevronRight, Download, List, Pause, Play, Plus, Presentation, SlidersHorizontal } from "lucide-react"

import { Filmstrip } from "@/components/Filmstrip"
import { SlideView } from "@/components/SlideView"
import { TunePanel } from "@/components/TunePanel"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { deckReducer, type DeckState } from "@/lib/deck-state"
import { downloadDeckHtml } from "@/lib/export-html"
import { downloadAllPngs, downloadSlidePng } from "@/lib/export-png"
import { readImageFile } from "@/lib/image"
import { SAMPLE_OUTLINE, parseOutline } from "@/lib/parser"
import { loadDeck, saveDeck } from "@/lib/storage"
import { instantiateTemplate, templateById } from "@/lib/templates"
import { themeById } from "@/lib/themes"
import { LAYOUTS, LAYOUT_META, slugify, stageSize, type Layout } from "@/lib/types"

function boot(): DeckState {
  return { deck: loadDeck() ?? instantiateTemplate("pitch"), index: 0 }
}

export default function App() {
  const [state, dispatch] = useReducer(deckReducer, undefined, boot)
  const [playing, setPlaying] = useState(true)
  const [present, setPresent] = useState(false)
  const [tuneOpen, setTuneOpen] = useState(false)
  const [outlineOpen, setOutlineOpen] = useState(false)
  const [outline, setOutline] = useState(SAMPLE_OUTLINE)
  const [outlineError, setOutlineError] = useState("")
  const [pendingTemplate, setPendingTemplate] = useState<string | null>(null)
  const [direction, setDirection] = useState<-1 | 1>(1)
  const [nav, setNav] = useState(0)
  const [status, setStatus] = useState("")
  const [saveError, setSaveError] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  const { deck, index } = state
  const slide = deck.slides[index] ?? deck.slides[0]
  const theme = themeById(deck.themeId)
  const { w, h } = stageSize(deck.aspect)
  const scale = useFit(w, h, stageRef, present)

  useEffect(() => {
    const timer = window.setTimeout(() => setSaveError(!saveDeck(deck)), 350)
    return () => window.clearTimeout(timer)
  }, [deck])

  useEffect(() => {
    if (!playing || outlineOpen || pendingTemplate || present === false && tuneOpen) return
    const timer = window.setInterval(() => {
      setDirection(1)
      setNav((value) => value + 1)
      dispatch({ type: "go", dir: 1 })
    }, 4800)
    return () => window.clearInterval(timer)
  }, [playing, outlineOpen, pendingTemplate, tuneOpen, present])

  useEffect(() => {
    if (!present) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
      return
    }
    void document.documentElement.requestFullscreen().catch(() => undefined)
  }, [present])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target
      if (target instanceof HTMLElement) {
        if (target.isContentEditable || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return
        if ((event.key === " " || event.key === "Enter") && target.closest("button, a, [role='menuitem']")) return
      }
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault()
        travel(1)
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault()
        travel(-1)
      } else if (event.key === "Home") {
        event.preventDefault()
        jump(0)
      } else if (event.key === "End") {
        event.preventDefault()
        jump(deck.slides.length - 1)
      } else if (event.key === "Escape") {
        setPresent(false)
      } else if ((event.key === "f" || event.key === "F") && !event.metaKey && !event.ctrlKey) {
        setPresent((value) => !value)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  function travel(dir: -1 | 1) {
    setPlaying(false)
    setDirection(dir)
    setNav((value) => value + 1)
    dispatch({ type: "go", dir })
  }

  function jump(next: number) {
    setPlaying(false)
    setDirection(next >= index ? 1 : -1)
    setNav((value) => value + 1)
    dispatch({ type: "jump", index: next })
  }

  async function addPhoto(file: File) {
    try {
      const image = await readImageFile(file)
      if (!slide) return
      dispatch({
        type: "patch-slide",
        id: slide.id,
        patch: { image, imageAlt: file.name, layout: "image-text" },
      })
      setStatus("Photo added. It never leaves this browser.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not read that image.")
    }
  }

  async function exportHtml() {
    if (!printRef.current) return
    setPlaying(false)
    downloadDeckHtml(printRef.current, deck, theme, `${slugify(deck.name)}.html`)
    setStatus("Downloaded a single HTML file. Open it to present.")
  }

  async function exportPng(all: boolean) {
    const nodes = printRef.current ? [...printRef.current.querySelectorAll<HTMLElement>(".slide")] : []
    if (nodes.length === 0) return
    setPlaying(false)
    try {
      if (all) {
        await downloadAllPngs(nodes, deck, (done, total) => setStatus(`Exporting ${done} of ${total}`))
        setStatus("Downloaded a zip of PNG slides.")
      } else {
        const node = nodes[index]
        if (!node) return
        setStatus("Exporting this slide…")
        await downloadSlidePng(node, deck, index)
        setStatus("Downloaded this slide as a PNG.")
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not export PNGs.")
    }
  }

  function applyOutline() {
    const result = parseOutline(outline)
    if (!result.ok) {
      setOutlineError(result.error)
      return
    }
    dispatch({
      type: "replace",
      deck: { ...deck, name: result.name || deck.name, slides: result.slides },
    })
    setOutlineError("")
    setOutlineOpen(false)
    setPlaying(false)
    setNav((value) => value + 1)
    setStatus("Outline turned into slides. Click any line to edit it.")
  }

  if (!slide) return null

  return (
    <div
      className={present ? "studio is-present" : "studio"}
      onFocusCapture={(event) => {
        const target = event.target
        if (target instanceof HTMLElement && target.isContentEditable) setPlaying(false)
      }}
    >
      <style>{`@page { margin: 0; size: ${w}px ${h}px; }`}</style>
      <header className="topbar">
        <div className="wordmark">
          Dahling
          <span>Slide Studio</span>
        </div>
        <input
          className="name-input"
          aria-label="Deck name"
          value={deck.name}
          onChange={(event) => dispatch({ type: "rename", name: event.target.value })}
        />
        <span className="status-note">
          {index + 1} / {deck.slides.length}
        </span>
      </header>

      <div className={tuneOpen ? "workspace tune-open" : "workspace"}>
        <Filmstrip
          deck={deck}
          theme={theme}
          index={index}
          onJump={jump}
          onReorder={(from, to) => {
            setPlaying(false)
            dispatch({ type: "reorder", from, to })
          }}
        />

        <div
          className="stage-viewport"
          ref={stageRef}
          onWheel={(event) => {
            if (Math.abs(event.deltaY) < 24) return
            event.preventDefault()
            travel(event.deltaY > 0 ? 1 : -1)
          }}
          onPointerDown={(event) => {
            const target = event.target
            if (target instanceof HTMLElement && target.closest("button, a, input, label")) return
            swipe.current = { x: event.clientX, y: event.clientY }
          }}
          onPointerUp={(event) => {
            const start = swipe.current
            swipe.current = null
            if (!start) return
            const dx = event.clientX - start.x
            const dy = event.clientY - start.y
            if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
            travel(dx < 0 ? 1 : -1)
          }}
        >
          <div className="stage-frame" style={{ width: w * scale, height: h * scale, background: theme.stage }}>
            <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <SlideView
                key={`${slide.id}-${nav}`}
                slide={slide}
                theme={theme}
                accent={deck.accent}
                aspect={deck.aspect}
                index={index}
                total={deck.slides.length}
                deckName={deck.name}
                editable={!present}
                still={false}
                animateStat={present || playing}
                direction={direction}
                onPatch={(patch) => dispatch({ type: "patch-slide", id: slide.id, patch })}
                onPatchItem={(itemId, patch) => dispatch({ type: "patch-item", id: slide.id, itemId, patch })}
                onAddItem={() => dispatch({ type: "add-item", id: slide.id })}
                onRemoveItem={(itemId) => dispatch({ type: "remove-item", id: slide.id, itemId })}
                onImageFile={(file) => void addPhoto(file)}
                onClearImage={() => dispatch({ type: "patch-slide", id: slide.id, patch: { image: null } })}
              />
              {playing && <div className="playhead" key={nav} />}
            </div>
          </div>
          <button type="button" className="stage-arrow prev" aria-label="Previous slide" onClick={() => travel(-1)}>
            <ChevronLeft />
          </button>
          <button type="button" className="stage-arrow next" aria-label="Next slide" onClick={() => travel(1)}>
            <ChevronRight />
          </button>

          <div className="dock">
            <div className="dock-pill">
              <Button variant="ghost" size="sm" onClick={() => setPlaying((value) => !value)} aria-pressed={playing} aria-label={playing ? "Pause" : "Play"}>
                {playing ? <Pause /> : <Play />}
                <span className="dock-label">{playing ? "Pause" : "Play"}</span>
              </Button>
              <Button size="sm" onClick={() => setPresent(true)} aria-label="Present">
                <Presentation />
                <span className="dock-label">Present</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setTuneOpen((value) => !value)} aria-pressed={tuneOpen} aria-label="Tune">
                <SlidersHorizontal />
                <span className="dock-label">Tune</span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="sm" aria-label="Add" />}>
                  <Plus />
                  <span className="dock-label">Add</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {LAYOUTS.map((layout) => (
                    <DropdownMenuItem
                      key={layout}
                      onClick={() => {
                        setPlaying(false)
                        dispatch({ type: "add", layout: layout satisfies Layout })
                      }}
                    >
                      {LAYOUT_META[layout].label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="sm" aria-label="Outline" onClick={() => { setOutlineError(""); setOutlineOpen(true); setPlaying(false) }}>
                <List />
                <span className="dock-label">Outline</span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="sm" aria-label="Export" />}>
                  <Download />
                  <span className="dock-label">Export</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => void exportHtml()}>Download HTML</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void exportPng(false)}>This slide as PNG</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void exportPng(true)}>All slides as PNG zip</DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setPlaying(false)
                      window.print()
                    }}
                  >
                    Print / save PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {tuneOpen && (
          <>
            <button type="button" className="tune-backdrop" aria-label="Close tune" onClick={() => setTuneOpen(false)} />
            <TunePanel
              deck={deck}
              layout={slide.layout}
              onClose={() => setTuneOpen(false)}
              onLayout={(layout) => dispatch({ type: "layout", id: slide.id, layout })}
              onTheme={(themeId, accent) => dispatch({ type: "theme", themeId, accent })}
              onAccent={(accent) => dispatch({ type: "accent", accent })}
              onAspect={(aspect) => dispatch({ type: "aspect", aspect })}
              onImage={(file) => void addPhoto(file)}
              onDuplicate={() => {
                setPlaying(false)
                dispatch({ type: "duplicate", id: slide.id })
              }}
              onDelete={() => {
                setPlaying(false)
                dispatch({ type: "delete", id: slide.id })
              }}
              onMove={(dir) => {
                setPlaying(false)
                dispatch({ type: "move", id: slide.id, dir })
              }}
              onTemplate={(id) => setPendingTemplate(id)}
            />
          </>
        )}
      </div>

      <footer className="app-foot">
        <span>
          {status || (saveError ? "Couldn’t save — the photos may be too large for this browser." : "Click any words to edit. Autosaved in this browser.")}
        </span>
        <span>
          Slide craft adapted from{" "}
          <a href="https://github.com/zarazhangrui/frontend-slides" target="_blank" rel="noreferrer">
            Frontend Slides
          </a>{" "}
          by Zara Zhang (MIT).
        </span>
      </footer>

      {present && (
        <div className="present-bar">
          <button type="button" onClick={() => travel(-1)}>Prev</button>
          <span>
            {index + 1} / {deck.slides.length}
          </span>
          <button type="button" onClick={() => setPresent(false)}>Exit</button>
          <button type="button" onClick={() => travel(1)}>Next</button>
        </div>
      )}

      <div className="print-deck" ref={printRef} aria-hidden>
        {deck.slides.map((item, slideIndex) => (
          <SlideView
            key={item.id}
            slide={item}
            theme={theme}
            accent={deck.accent}
            aspect={deck.aspect}
            index={slideIndex}
            total={deck.slides.length}
            deckName={deck.name}
            editable={false}
            still
            animateStat={false}
            direction={1}
            onPatch={() => undefined}
            onPatchItem={() => undefined}
            onAddItem={() => undefined}
            onRemoveItem={() => undefined}
            onImageFile={() => undefined}
            onClearImage={() => undefined}
          />
        ))}
      </div>

      <Dialog open={outlineOpen} onOpenChange={setOutlineOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Paste an outline</DialogTitle>
            <DialogDescription>
              Headings become slides. Bullets become a list, STAT a big number, a line starting with &gt; a quote,
              LEFT and RIGHT a comparison. Nothing is sent anywhere.
            </DialogDescription>
          </DialogHeader>
          <Textarea value={outline} onChange={(event) => setOutline(event.target.value)} rows={14} spellCheck />
          {outlineError && <p className="text-destructive text-sm">{outlineError}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOutline(SAMPLE_OUTLINE)}>
              Example
            </Button>
            <Button onClick={applyOutline}>Build slides</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pendingTemplate !== null} onOpenChange={(open) => { if (!open) setPendingTemplate(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace this deck?</DialogTitle>
            <DialogDescription>
              {pendingTemplate ? templateById(pendingTemplate).name : "This template"} will replace the slides saved in
              this browser. The look and the words are starters — edit them after.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingTemplate(null)}>
              Keep this deck
            </Button>
            <Button
              onClick={() => {
                if (!pendingTemplate) return
                dispatch({ type: "replace", deck: instantiateTemplate(pendingTemplate) })
                setPendingTemplate(null)
                setPlaying(false)
                setNav((value) => value + 1)
              }}
            >
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="sr-only" aria-live="polite">
        {deck.name}, slide {index + 1} of {deck.slides.length}. {slide.title || slide.quote}
      </div>
    </div>
  )
}

function useFit(w: number, h: number, ref: RefObject<HTMLDivElement | null>, present: boolean) {
  const [scale, setScale] = useState(0.4)
  useEffect(() => {
    const measure = () => {
      const box = present
        ? { width: window.innerWidth, height: window.innerHeight }
        : ref.current?.getBoundingClientRect()
      if (!box || box.width === 0) return
      const insetX = present ? 32 : 72
      const insetTop = present ? 28 : 28
      const insetBottom = present ? 150 : 96
      setScale(
        Math.max(0.08, Math.min((box.width - insetX) / w, (box.height - insetTop - insetBottom) / h)),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (ref.current) observer.observe(ref.current)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [w, h, present, ref])
  return scale
}
