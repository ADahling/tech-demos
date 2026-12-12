import { useEffect, useRef, useState, type CSSProperties } from "react"

import { ControlDeck, type DeckState } from "@/components/ControlDeck"
import { GraphicsNotice } from "@/components/GraphicsNotice"
import { publicUrl } from "@/playground/assets"
import { HANDLE, frameRatio, meshLongSide } from "@/playground/brand"
import { estimateDepth } from "@/playground/depthModel"
import { Playground, preparePhoto } from "@/playground/engine"
import { probeGraphics, type GraphicsKind } from "@/playground/graphics"

const badgeUrl = publicUrl("turbo-badge.png")

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const playgroundRef = useRef<Playground | null>(null)
  const softwareRef = useRef(false)
  const [graphics, setGraphics] = useState<GraphicsKind | "checking">("checking")
  const [lost, setLost] = useState(false)
  const [draggingFile, setDraggingFile] = useState(false)
  const [status, setStatus] = useState("Turning Turbo…")
  const [state, setState] = useState<DeckState>({
    relight: 0.4,
    lightAngle: 38,
    spots: true,
    throwKind: "glow",
    frame: "vertical",
    watermark: true,
    recording: false,
    secondsLeft: 10,
    busy: true,
    canRecord: false,
    backend: "starting",
    message: "",
  })

  useEffect(() => {
    const prevent = (event: DragEvent) => event.preventDefault()
    window.addEventListener("dragover", prevent)
    window.addEventListener("drop", prevent)
    return () => {
      window.removeEventListener("dragover", prevent)
      window.removeEventListener("drop", prevent)
    }
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let playground: Playground | null = null
    let cancelled = false
    const boot = async () => {
      const probe = await probeGraphics()
      if (cancelled) return
      softwareRef.current = probe.software
      setGraphics(probe.kind)
      if (probe.kind === "none") return
      const badge = await loadBadge()
      if (cancelled) return
      try {
        playground = await Playground.mount({
          host,
          preferWebGPU: probe.kind === "webgpu",
          software: probe.software,
          frame: "vertical",
          badge,
          onContextLost: () => {
            if (!cancelled) setLost(true)
          },
        })
      } catch {
        if (!cancelled) setGraphics("none")
        return
      }
      if (cancelled) {
        playground.dispose()
        return
      }
      playgroundRef.current = playground
      setState((current) => ({
        ...current,
        backend: playground?.backend ?? "webgl",
        canRecord: playground?.canRecord() ?? false,
      }))
      try {
        await playground.loadTurbo(publicUrl("turbo.jpg"), publicUrl("turbo-depth.bin"))
        if (!cancelled) {
          setStatus("")
          setState((current) => ({ ...current, busy: false, message: "" }))
        }
      } catch (error) {
        if (!cancelled) {
          setStatus("")
          setState((current) => ({
            ...current,
            busy: false,
            message: error instanceof Error ? error.message : "Turbo could not be opened.",
          }))
        }
      }
    }
    void boot()
    return () => {
      cancelled = true
      playground?.dispose()
      playgroundRef.current = null
    }
  }, [])

  const patch = (partial: Partial<DeckState>) => setState((current) => ({ ...current, ...partial }))

  const openPhoto = async (file: File) => {
    const playground = playgroundRef.current
    if (!playground || state.recording) return
    patch({ busy: true, message: "" })
    setStatus("Opening the photo…")
    try {
      const image = await preparePhoto(file)
      setStatus("Finding the depth…")
      const depth = await estimateDepth(
        image,
        image.naturalWidth,
        image.naturalHeight,
        setStatus,
        meshLongSide(softwareRef.current, window.innerWidth),
      )
      playground.setPhoto(image, depth)
      setStatus("")
      patch({ busy: false, message: "Your photo is in the studio. Tap it to toss a ball." })
    } catch (error) {
      setStatus("")
      patch({
        busy: false,
        message: error instanceof Error ? error.message : "That photo could not be turned.",
      })
    }
  }

  if (lost) return <GraphicsNotice kind="lost" />
  if (graphics === "none") return <GraphicsNotice kind="unavailable" />

  const ratio = frameRatio(state.frame)

  return (
    <div className="dark flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div>
          <p className="font-serif text-3xl leading-none text-primary italic">Dahling</p>
          <p className="mt-1 text-[11px] tracking-[0.22em] text-[#F6E7D4]/80 uppercase">Photo 3D</p>
        </div>
        <p className="hidden text-right text-xs text-muted-foreground sm:block">
          One photo. Orbit, relight, and save a Reel.
        </p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div
          className="stage-slot relative min-h-0 flex-1"
          onDragEnter={(event) => {
            event.preventDefault()
            setDraggingFile(true)
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setDraggingFile(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDraggingFile(false)
            const file = event.dataTransfer.files[0]
            if (file) void openPhoto(file)
          }}
        >
          <div
            className="stage-frame absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-[#F6E7D4]/15"
            style={{ "--frame-ratio": ratio } as CSSProperties}
          >
            <div ref={hostRef} className="absolute inset-0" />
            <div className="stage-vignette pointer-events-none absolute inset-0" />
            {state.watermark ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center px-3">
                <div className="flex max-w-[94%] items-center gap-1.5 rounded-full bg-black/75 py-0.5 pr-2.5 pl-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] ring-1 ring-[#F6E7D4]/45 sm:gap-2 sm:py-1 sm:pr-3 sm:pl-1">
                  <img src={badgeUrl} alt="" className="size-6 rounded-full sm:size-9" />
                  <span className="font-serif text-[9px] whitespace-nowrap text-[#F6E7D4] sm:text-xs">{HANDLE}</span>
                </div>
              </div>
            ) : null}
            {status ? (
              <div className="absolute inset-0 flex items-end justify-center bg-black/25 p-6">
                <div className="w-full max-w-xs overflow-hidden rounded-full bg-black/70 ring-1 ring-[#F6E7D4]/30">
                  <div className="relative px-4 py-2 text-center text-xs text-[#F6E7D4]">
                    <span className="progress-sweep absolute inset-y-0 left-0 w-1/3 bg-[#FF3EA5]/50" />
                    <span className="relative">{status}</span>
                  </div>
                </div>
              </div>
            ) : null}
            {draggingFile ? (
              <div className="pointer-events-none absolute inset-3 flex items-center justify-center rounded-xl border border-dashed border-primary bg-black/50 text-sm text-[#F6E7D4]">
                Drop the photo
              </div>
            ) : null}
          </div>
        </div>
        <aside className="max-h-[58dvh] shrink-0 overflow-y-auto border-t border-border bg-card/80 md:max-h-none md:w-80 md:border-t-0 md:border-l">
          <ControlDeck
            state={state}
            onRelight={(relight) => {
              patch({ relight })
              playgroundRef.current?.setRelight(relight)
            }}
            onLightAngle={(lightAngle) => {
              patch({ lightAngle })
              playgroundRef.current?.setLightAngle(lightAngle)
            }}
            onSpots={(spots) => {
              patch({ spots })
              playgroundRef.current?.setSpots(spots)
            }}
            onThrowKind={(throwKind) => {
              patch({ throwKind })
              playgroundRef.current?.setThrowKind(throwKind)
            }}
            onFrame={(frame) => {
              patch({ frame })
              playgroundRef.current?.setFrame(frame)
            }}
            onWatermark={(watermark) => patch({ watermark })}
            onPick={() => fileRef.current?.click()}
            onRecord={() => {
              const playground = playgroundRef.current
              if (!playground || state.recording) return
              patch({ recording: true, secondsLeft: 10, message: "" })
              void playground
                .record((secondsLeft) => patch({ secondsLeft }))
                .then(() => patch({ recording: false, message: "Clip saved. Turbo is on every frame." }))
                .catch((error: unknown) => {
                  patch({
                    recording: false,
                    message: error instanceof Error ? error.message : "The clip could not be saved.",
                  })
                })
            }}
            onSnapshot={() => {
              const playground = playgroundRef.current
              if (!playground) return
              patch({ busy: true, message: "" })
              void playground
                .snapshot()
                .then(() => patch({ busy: false, message: "Snapshot saved with Turbo's mark." }))
                .catch((error: unknown) => {
                  patch({
                    busy: false,
                    message: error instanceof Error ? error.message : "The snapshot could not be saved.",
                  })
                })
            }}
          />
        </aside>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) void openPhoto(file)
        }}
      />
    </div>
  )
}

function loadBadge(): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Turbo's badge is missing"))
    image.src = badgeUrl
  })
}
