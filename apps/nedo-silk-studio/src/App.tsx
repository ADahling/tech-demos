import { useEffect, useRef, useState } from "react"
import { probeCapabilities } from "nedo-web-sim"

import { ControlPanel } from "@/components/ControlPanel"
import type { PanelHandlers, PanelState } from "@/components/ControlPanel"
import { WebGpuNotice } from "@/components/WebGpuNotice"
import { recordCanvasClip, downloadBlob, timestamp } from "@/studio/recorder"
import { SilkStudio } from "@/studio/simulation"
import { DEFAULT_SETTINGS, FRAME_ASPECTS } from "@/studio/types"
import type { FrameId } from "@/studio/types"
import type { RecordingHandle } from "@/studio/recorder"

type GpuStatus = "checking" | "ready" | "unsupported" | "error"

export default function App() {
  const stageRef = useRef<HTMLDivElement>(null)
  const frameBoxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const studioRef = useRef<SilkStudio | null>(null)
  const recordingRef = useRef<RecordingHandle | null>(null)
  const imageRef = useRef<ImageBitmap | null>(null)

  const [gpuStatus, setGpuStatus] = useState<GpuStatus>("checking")
  const [bootKey, setBootKey] = useState(0)
  const [booted, setBooted] = useState(false)
  const [errorDetail, setErrorDetail] = useState<string>()
  const [fps, setFps] = useState(0)
  const [frame, setFrame] = useState<FrameId>("wide")
  const [panel, setPanel] = useState<PanelState>({
    fabric: DEFAULT_SETTINGS.fabric,
    color: DEFAULT_SETTINGS.color,
    text: DEFAULT_SETTINGS.print.text,
    imageName: null,
    prop: DEFAULT_SETTINGS.prop,
    background: DEFAULT_SETTINGS.background,
    windEnabled: DEFAULT_SETTINGS.windEnabled,
    windStrength: DEFAULT_SETTINGS.windStrength,
    gravityScale: DEFAULT_SETTINGS.gravityScale,
    frame: "wide",
    recording: false,
  })

  // Gate on WebGPU support before mounting the studio at all.
  useEffect(() => {
    let cancelled = false
    probeCapabilities()
      .then((caps) => {
        if (!cancelled) setGpuStatus(caps.webgpu ? "ready" : "unsupported")
      })
      .catch(() => {
        if (!cancelled) setGpuStatus("unsupported")
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Boot the simulation once the canvas exists.
  useEffect(() => {
    if (gpuStatus !== "ready") return
    const canvas = canvasRef.current
    const container = frameBoxRef.current
    if (!canvas || !container) return
    let disposed = false
    let studio: SilkStudio | null = null

    SilkStudio.create({
      canvas,
      container,
      onFps: setFps,
      onFatalError: (message) => {
        setErrorDetail(message)
        setBooted(false)
        setGpuStatus("error")
      },
    })
      .then((instance) => {
        if (disposed) {
          instance.dispose()
          return
        }
        studio = instance
        studioRef.current = instance
        // Debug/capture hook (used by the repo's headless capture tooling).
        ;(window as Window & { __silkStudio?: SilkStudio }).__silkStudio = instance
        setBooted(true)
      })
      .catch((error: unknown) => {
        setErrorDetail(error instanceof Error ? error.message : String(error))
        setBooted(false)
        setGpuStatus("error")
      })

    return () => {
      disposed = true
      recordingRef.current?.stop()
      studio?.dispose()
      studioRef.current = null
    }
  }, [gpuStatus, bootKey])

  // Keep the stage box fitted to the chosen aspect ratio.
  useEffect(() => {
    const stage = stageRef.current
    const box = frameBoxRef.current
    if (!stage || !box) return
    const aspect = FRAME_ASPECTS[frame]
    const fit = () => {
      const pad = 24
      const availW = stage.clientWidth - pad
      const availH = stage.clientHeight - pad
      let width = availW
      let height = width / aspect
      if (height > availH) {
        height = availH
        width = height * aspect
      }
      box.style.width = `${Math.max(160, Math.floor(width))}px`
      box.style.height = `${Math.max(160, Math.floor(height))}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [frame, gpuStatus])

  const handlers: PanelHandlers = {
    onFabric: (id) => {
      studioRef.current?.setFabric(id)
      setPanel((p) => ({ ...p, fabric: id }))
    },
    onColor: (color) => {
      studioRef.current?.setColor(color)
      setPanel((p) => ({ ...p, color }))
    },
    onText: (text) => {
      studioRef.current?.setText(text)
      setPanel((p) => ({ ...p, text }))
    },
    onImage: (file) => {
      if (!file) {
        imageRef.current?.close()
        imageRef.current = null
        studioRef.current?.setImage(null)
        setPanel((p) => ({ ...p, imageName: null }))
        return
      }
      createImageBitmap(file)
        .then((bitmap) => {
          imageRef.current?.close()
          imageRef.current = bitmap
          studioRef.current?.setImage(bitmap)
          setPanel((p) => ({ ...p, imageName: file.name }))
        })
        .catch(() => {
          setPanel((p) => ({ ...p, imageName: null }))
        })
    },
    onProp: (id) => {
      studioRef.current?.setProp(id)
      setPanel((p) => ({ ...p, prop: id }))
    },
    onBackground: (id) => {
      studioRef.current?.setBackground(id)
      setPanel((p) => ({ ...p, background: id }))
    },
    onWindEnabled: (enabled) => {
      studioRef.current?.setWindEnabled(enabled)
      setPanel((p) => ({ ...p, windEnabled: enabled }))
    },
    onWindStrength: (strength) => {
      studioRef.current?.setWindStrength(strength)
      setPanel((p) => ({ ...p, windStrength: strength }))
    },
    onGravity: (scale) => {
      studioRef.current?.setGravityScale(scale)
      setPanel((p) => ({ ...p, gravityScale: scale }))
    },
    onFrame: (next) => {
      setFrame(next)
      setPanel((p) => ({ ...p, frame: next }))
    },
    onSnapshot: () => {
      const studio = studioRef.current
      if (!studio) return
      void studio.snapshot().then((blob) => {
        if (blob) downloadBlob(blob, `silk-studio-${timestamp()}.png`)
      })
    },
    onRecord: (seconds) => {
      const studio = studioRef.current
      if (!studio || recordingRef.current) return
      const handle = recordCanvasClip(studio.getCanvas(), seconds, () => {
        recordingRef.current = null
        setPanel((p) => ({ ...p, recording: false }))
      })
      if (handle) {
        recordingRef.current = handle
        setPanel((p) => ({ ...p, recording: true }))
      }
    },
    onStopRecording: () => {
      recordingRef.current?.stop()
    },
    onReset: () => studioRef.current?.reset(),
  }

  const restart = () => {
    recordingRef.current?.stop()
    recordingRef.current = null
    setBooted(false)
    setFps(0)
    setErrorDetail(undefined)
    setPanel((p) => ({ ...p, recording: false }))
    setGpuStatus("ready")
    setBootKey((key) => key + 1)
  }

  const stageNotice =
    gpuStatus === "unsupported" ? (
      <WebGpuNotice variant="missing" />
    ) : gpuStatus === "error" ? (
      <WebGpuNotice variant="lost" detail={errorDetail} onRestart={restart} />
    ) : null

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-2xl text-primary">Silk Studio</h1>
          <span className="text-xs uppercase tracking-[0.28em] text-muted-foreground">
            Dahling Digital
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {panel.recording ? (
            <span className="flex items-center gap-1.5 text-destructive">
              <span className="size-2 animate-pulse rounded-full bg-destructive" />
              REC
            </span>
          ) : null}
          <span className="tabular-nums">{fps} fps</span>
          <span className="hidden sm:inline">neural cloth · NeDO Web Sim · WebGPU</span>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div
          ref={stageRef}
          className="flex min-h-[280px] min-w-0 flex-1 items-center justify-center bg-[#0d0609] p-4"
        >
          {stageNotice ?? (
            <div
              ref={frameBoxRef}
              className="relative overflow-hidden rounded-xl shadow-2xl shadow-black/60"
            >
              <canvas ref={canvasRef} className="block h-full w-full" />
              {gpuStatus === "checking" || !booted ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                  <p className="font-serif text-xl text-primary">Unrolling the silk…</p>
                </div>
              ) : null}
              <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-white/60">
                drag the fabric · scroll to zoom · drag empty space to orbit
              </p>
            </div>
          )}
        </div>
        <aside className="h-[46vh] w-full shrink-0 overflow-hidden border-t border-border bg-card md:h-auto md:w-[320px] md:border-t-0 md:border-l">
          <ControlPanel state={panel} on={handlers} disabled={gpuStatus !== "ready" || !booted} />
        </aside>
      </main>
    </div>
  )
}
