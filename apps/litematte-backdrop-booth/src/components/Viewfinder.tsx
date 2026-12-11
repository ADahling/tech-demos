import { useEffect } from "react"
import type { RefObject } from "react"

import type { BoothNotice } from "@/booth/types"
import type { Framing } from "@/booth/types"
import { FRAMINGS } from "@/booth/types"

type ViewfinderProps = {
  stageRef: RefObject<HTMLDivElement | null>
  finderRef: RefObject<HTMLDivElement | null>
  videoRef: RefObject<HTMLVideoElement | null>
  beforeRef: RefObject<HTMLCanvasElement | null>
  afterRef: RefObject<HTMLCanvasElement | null>
  glRef: RefObject<HTMLCanvasElement | null>
  posterUrl: string
  phase: "loading" | "ready" | "error"
  framing: Framing
  split: number
  onSplit: (value: number) => void
  recording: boolean
  sourceLabel: string
  notices: BoothNotice[]
  onDismiss: (id: string) => void
  needsGesture: boolean
  onPlay: () => void
}

function clampSplit(value: number): number {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

export function Viewfinder({
  stageRef,
  finderRef,
  videoRef,
  beforeRef,
  afterRef,
  glRef,
  posterUrl,
  phase,
  framing,
  split,
  onSplit,
  recording,
  sourceLabel,
  notices,
  onDismiss,
  needsGesture,
  onPlay,
}: ViewfinderProps) {
  useEffect(() => {
    const stage = stageRef.current
    const box = finderRef.current
    if (!stage || !box) return
    const aspect = FRAMINGS[framing].width / FRAMINGS[framing].height
    const fit = () => {
      const pad = 32
      const availW = Math.max(160, stage.clientWidth - pad)
      const availH = Math.max(160, stage.clientHeight - pad)
      let width = availW
      let height = width / aspect
      if (height > availH) {
        height = availH
        width = height * aspect
      }
      box.style.width = `${Math.floor(width)}px`
      box.style.height = `${Math.floor(height)}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [finderRef, framing, stageRef])

  const ready = phase === "ready"
  const showCompare = split > 0.04 && split < 0.96

  const splitFromPointer = (clientX: number) => {
    const box = finderRef.current
    if (!box) return
    const rect = box.getBoundingClientRect()
    if (rect.width <= 0) return
    onSplit(clampSplit((clientX - rect.left) / rect.width))
  }

  return (
    <div ref={stageRef} className="booth-stage flex min-h-[42vh] min-w-0 flex-1 items-center justify-center p-3 md:min-h-0 md:p-5">
      <div ref={finderRef} className="relative">
        <div
          className={`absolute inset-0 overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/50 ${
            recording ? "ring-2 ring-destructive" : "ring-1 ring-[#FF3EA5]/70"
          }`}
        >
          <video
            ref={videoRef}
            poster={posterUrl}
            playsInline
            muted
            className={
              ready
                ? "pointer-events-none fixed top-0 -left-[9999px] h-[360px] w-[640px] opacity-0"
                : "absolute inset-0 h-full w-full object-cover"
            }
          />
          <canvas
            ref={afterRef}
            className={ready ? "absolute inset-0 h-full w-full" : "hidden"}
          />
          <canvas
            ref={beforeRef}
            className={ready ? "pointer-events-none absolute inset-0 h-full w-full" : "hidden"}
            style={ready ? { clipPath: `inset(0 ${(1 - split) * 100}% 0 0)` } : undefined}
          />
          <div className="pointer-events-none absolute inset-3">
            <span className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-[#FF3EA5]" />
            <span className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-[#FF3EA5]" />
            <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-[#F6F1E7]/80" />
            <span className="absolute right-0 bottom-0 h-6 w-6 border-r-2 border-b-2 border-[#F6F1E7]/80" />
          </div>
          <p className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] tracking-wide text-[#F6F1E7] uppercase">
            {sourceLabel}
            <span className="text-[#F6F1E7]/70"> · on this device</span>
          </p>
          {showCompare ? (
            <>
              <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/55 px-1.5 py-0.5 text-[10px] tracking-widest text-[#F6F1E7] uppercase">
                Before
              </span>
              <span className="pointer-events-none absolute right-3 bottom-3 rounded bg-black/55 px-1.5 py-0.5 text-[10px] tracking-widest text-[#FF3EA5] uppercase">
                After
              </span>
            </>
          ) : null}
          {phase === "loading" ? (
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 font-serif text-sm text-[#F6F1E7]">
              Warming up the matte…
            </p>
          ) : null}
          {needsGesture ? (
            <button
              type="button"
              onClick={onPlay}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-[#FF3EA5] px-4 py-2 font-serif text-[#F6F1E7]"
            >
              Play the sample
            </button>
          ) : null}
          {notices.length > 0 ? (
            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-col gap-2">
              {notices.map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-xl border border-[#FF3EA5]/50 bg-[#1a1014]/92 p-3 text-left shadow-lg backdrop-blur-sm"
                  role="status"
                >
                  <p className="font-serif text-base text-[#F6F1E7]">{notice.title}</p>
                  <p className="mt-1 text-sm leading-snug text-[#F6F1E7]/80">{notice.body}</p>
                  <button
                    type="button"
                    className="mt-2 text-xs tracking-wide text-[#FF3EA5] uppercase"
                    onClick={() => onDismiss(notice.id)}
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {ready ? (
          <button
            type="button"
            aria-label="Drag to compare the original and the matte"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split * 100)}
            role="slider"
            className="absolute top-0 z-30 h-full w-8 -translate-x-1/2 cursor-ew-resize border-0 bg-transparent p-0"
            style={{ left: `${split * 100}%` }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              splitFromPointer(event.clientX)
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
              splitFromPointer(event.clientX)
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault()
                onSplit(clampSplit(split - 0.02))
              } else if (event.key === "ArrowRight") {
                event.preventDefault()
                onSplit(clampSplit(split + 0.02))
              } else if (event.key === "Home") {
                event.preventDefault()
                onSplit(0)
              } else if (event.key === "End") {
                event.preventDefault()
                onSplit(1)
              }
            }}
          >
            <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-[#FF3EA5]" />
            <span className="absolute top-1/2 left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#F6F1E7]/80 bg-[#FF3EA5] text-[10px] font-semibold text-[#1a1014] shadow-lg">
              ↔
            </span>
          </button>
        ) : null}
      </div>
      <canvas ref={glRef} className="pointer-events-none fixed top-0 -left-[9999px] h-px w-px opacity-0" aria-hidden />
    </div>
  )
}
