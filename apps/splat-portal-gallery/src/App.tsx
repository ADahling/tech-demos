import { useEffect, useRef, useState } from "react"
import { ControlPanel } from "@/components/hud/ControlPanel"
import { CreditsFooter } from "@/components/hud/CreditsFooter"
import { HintToast } from "@/components/hud/HintToast"
import { Joystick } from "@/components/hud/Joystick"
import { LoadingOverlay } from "@/components/hud/LoadingOverlay"
import { StatusBar } from "@/components/hud/StatusBar"
import { UnsupportedScreen } from "@/components/hud/UnsupportedScreen"
import { PortalEngine } from "@/engine/PortalEngine"
import type { Backend, LoadState } from "@/engine/types"
import { WORLD_ORDER, WORLDS, type WorldId } from "@/engine/worlds"

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<PortalEngine | null>(null)
  const [backend, setBackend] = useState<Backend | null>(null)
  const [fatal, setFatal] = useState<string | null>(null)
  const [fps, setFps] = useState(0)
  const [worldId, setWorldId] = useState<WorldId>(WORLD_ORDER[0])
  const [loads, setLoads] = useState<Partial<Record<WorldId, LoadState>>>({})
  const [traveling, setTraveling] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [tintHue, setTintHue] = useState(0)
  const [hideRadius, setHideRadius] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let engine: PortalEngine | null = null
    let cancelled = false

    PortalEngine.create(canvas, {
      onBackend: setBackend,
      onLoad: (state) =>
        setLoads((prev) => ({ ...prev, [state.worldId]: state })),
      onWorldChange: setWorldId,
      onFps: setFps,
      onTraveling: setTraveling,
      onFatal: setFatal,
    })
      .then((created) => {
        if (cancelled) {
          created.dispose()
          return
        }
        engine = created
        engineRef.current = created
      })
      .catch((error) => {
        console.error(error)
        setFatal(
          error instanceof Error
            ? error.message
            : "The viewer failed to start.",
        )
      })

    const markInteracted = () => setInteracted(true)
    canvas.addEventListener("pointerdown", markInteracted, { once: true })
    window.addEventListener("keydown", markInteracted, { once: true })

    return () => {
      cancelled = true
      canvas.removeEventListener("pointerdown", markInteracted)
      window.removeEventListener("keydown", markInteracted)
      engine?.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.applyUserSettings({ tintHue, hideRadius })
  }, [tintHue, hideRadius])

  const homeLoad = loads[worldId]
  const showLoading = !fatal && (!homeLoad || !homeLoad.done) && !backendReady(loads)

  const world = WORLDS[worldId]

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-neutral-950 text-neutral-100">
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none select-none outline-none"
      />

      {fatal ? (
        <UnsupportedScreen message={fatal} />
      ) : (
        <>
          <StatusBar
            backend={backend}
            fps={fps}
            world={world}
            loads={loads}
            traveling={traveling}
          />
          <ControlPanel
            tintHue={tintHue}
            onTintHue={setTintHue}
            hideRadius={hideRadius}
            onHideRadius={setHideRadius}
            onReset={() => {
              setTintHue(0)
              setHideRadius(0)
              engineRef.current?.reset()
            }}
          />
          <HintToast visible={!showLoading && !interacted} />
          <Joystick onChange={(x, y) => engineRef.current?.setJoystick(x, y)} />
          <CreditsFooter world={world} />
          {showLoading && <LoadingOverlay loads={loads} firstWorld={worldId} />}
        </>
      )}
    </div>
  )
}

function backendReady(loads: Partial<Record<WorldId, LoadState>>): boolean {
  const first = loads[WORLD_ORDER[0]]
  return Boolean(first?.done)
}
