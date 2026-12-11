import { useEffect, useRef, useState } from "react"

import type { FrameId, SceneId, ThemeId } from "@/world/catalog"
import { cleanHeadline } from "@/world/headline"
import { mountWorld, webglAvailable } from "@/world/engine.js"

export type WorldApi = {
  view: { tyaw: number; tpitch: number; yaw: number; pitch: number }
  canvas: HTMLCanvasElement
  setFrame: (mode: FrameId) => void
  setHeadline: (text: string) => void
  replay: () => void
  dispose: () => void
}

type StageProps = {
  sceneId: SceneId
  themeId: ThemeId
  headline: string
  frame: FrameId
  apiRef: { current: WorldApi | null }
  onReady: (ready: boolean) => void
}

type Phase = "loading" | "ready" | "error"

export function Stage({ sceneId, themeId, headline, frame, apiRef, onReady }: StageProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef(headline)
  const frameRef = useRef(frame)
  const mountedLine = useRef(headline)
  const [phase, setPhase] = useState<Phase>("loading")
  const [message, setMessage] = useState("This browser can't open a paper world. WebGL needs to be available.")
  headlineRef.current = headline
  frameRef.current = frame

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (!webglAvailable()) {
      setPhase("error")
      onReady(false)
      return
    }
    let cancelled = false
    let world: WorldApi | null = null
    setPhase("loading")
    onReady(false)
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const next = (await mountWorld(mount, {
            sceneId,
            themeId,
            headline: cleanHeadline(headlineRef.current),
            frame: frameRef.current,
          })) as unknown as WorldApi
          if (cancelled) {
            next.dispose()
            return
          }
          world = next
          apiRef.current = next
          mountedLine.current = headlineRef.current
          setPhase("ready")
          onReady(true)
        } catch (err) {
          if (cancelled) return
          setMessage(err instanceof Error ? err.message : "The paper world didn't open.")
          setPhase("error")
          onReady(false)
        }
      })()
    }, 30)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      apiRef.current = null
      world?.dispose()
    }
  }, [sceneId, themeId, apiRef, onReady])

  useEffect(() => {
    if (phase !== "ready") return
    if (mountedLine.current === headline) return
    mountedLine.current = headline
    apiRef.current?.setHeadline(cleanHeadline(headline))
  }, [headline, phase, apiRef])

  useEffect(() => {
    if (phase !== "ready") return
    apiRef.current?.setFrame(frame)
  }, [frame, phase, apiRef])

  return (
    <div className="relative h-full min-h-[52dvh] w-full bg-[#241c22] lg:min-h-0">
      <div ref={mountRef} className="absolute inset-0" />
      {phase === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#f7f1e6] text-[#2a1c22]">
          <p className="font-serif text-4xl italic tracking-tight">Dahling Dreams</p>
          <p className="mt-2 text-sm tracking-wide text-[#6a5348]">Opening the book…</p>
        </div>
      ) : null}
      {phase === "error" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f7f1e6] p-8 text-center text-[#2a1c22]">
          <div className="max-w-sm">
            <p className="font-serif text-3xl italic">The book stays shut</p>
            <p className="mt-3 text-sm leading-relaxed text-[#6a5348]">{message}</p>
          </div>
        </div>
      ) : null}
      {phase === "ready" ? (
        <p className="pointer-events-none absolute bottom-3 left-1/2 w-[min(28rem,90%)] -translate-x-1/2 text-center text-[11px] tracking-wide text-[#fff6ea]/80">
          Drag or scroll to look around. Tap the page to fold it flat.
        </p>
      ) : null}
    </div>
  )
}
