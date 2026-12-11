import { useCallback, useEffect, useRef, useState } from "react"

import { Dock } from "@/components/Dock"
import { Stage, type WorldApi } from "@/components/Stage"
import { CLIP_SECONDS, downloadBlob, pickRecorderMime, recordCanvas, savePng } from "@/world/capture"
import { sceneById, type FrameId, type SceneId, type ThemeId } from "@/world/catalog"
import { paperMusic } from "@/world/music.js"

export default function App() {
  const [scene, setScene] = useState<SceneId>("aspen")
  const [theme, setTheme] = useState<ThemeId>("dahling")
  const [frame, setFrame] = useState<FrameId>("stage")
  const [headline, setHeadline] = useState(sceneById("aspen").headline)
  const [touched, setTouched] = useState(false)
  const [music, setMusic] = useState(false)
  const [tilt, setTilt] = useState(false)
  const [recording, setRecording] = useState(false)
  const [ready, setReady] = useState(false)
  const [note, setNote] = useState("")
  const apiRef = useRef<WorldApi | null>(null)
  const dragging = useRef(false)
  const onReady = useCallback((next: boolean) => setReady(next), [])

  function chooseScene(id: SceneId) {
    setScene(id)
    if (!touched) setHeadline(sceneById(id).headline)
    if (music) paperMusic().chime([74, 78, 81])
  }

  function onMusic(on: boolean) {
    setMusic(on)
    const player = paperMusic()
    if (on) {
      player.unlock()
      void player.start()
      player.chime()
    } else {
      player.stop()
    }
  }

  async function onTilt() {
    if (tilt) {
      setTilt(false)
      return
    }
    const ctor = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (typeof ctor.requestPermission === "function") {
      try {
        const result = await ctor.requestPermission()
        if (result !== "granted") {
          setNote("Tilt needs permission from the browser.")
          return
        }
      } catch {
        setNote("Tilt needs permission from the browser.")
        return
      }
    }
    setTilt(true)
    setNote("Tip the phone to look around the page.")
  }

  function onPng() {
    const canvas = apiRef.current?.canvas
    if (!canvas) return
    savePng(canvas, `dahling-dreams-${scene}-${frame}.png`)
    setNote("Saved a PNG of this page.")
  }

  async function onRecord() {
    const world = apiRef.current
    if (!world || recording) return
    const mime = pickRecorderMime()
    if (!mime) {
      setNote("This browser can't record a WebM clip. Save a PNG instead.")
      return
    }
    setRecording(true)
    setNote("Recording eight seconds. The page folds and pops back up.")
    world.replay()
    try {
      const blob = await recordCanvas(world.canvas, CLIP_SECONDS, mime, (t) => {
        const live = apiRef.current
        if (!live) return
        live.view.tyaw = Math.max(-12, Math.min(12, -4 + Math.sin(t * Math.PI) * 7))
        live.view.tpitch = Math.max(40, Math.min(55, 48 + Math.sin(t * Math.PI * 2) * 1.4))
      })
      downloadBlob(blob, `dahling-dreams-${scene}-${frame}.webm`)
      setNote("Saved an 8 second WebM. Square and 9:16 frames are in the Frame row.")
    } catch {
      setNote("The recording didn't finish. Try the PNG.")
    } finally {
      setRecording(false)
    }
  }

  useEffect(() => {
    if (!tilt) return
    const onOrient = (event: DeviceOrientationEvent) => {
      if (dragging.current) return
      const world = apiRef.current
      if (!world) return
      const gamma = event.gamma ?? 0
      const beta = event.beta ?? 45
      world.view.tyaw = Math.max(-12, Math.min(12, gamma * 0.22))
      world.view.tpitch = Math.max(40, Math.min(55, 48 + (beta - 45) * 0.12))
    }
    window.addEventListener("deviceorientation", onOrient)
    return () => window.removeEventListener("deviceorientation", onOrient)
  }, [tilt])

  useEffect(() => {
    const down = () => {
      dragging.current = true
    }
    const up = () => {
      dragging.current = false
    }
    window.addEventListener("pointerdown", down)
    window.addEventListener("pointerup", up)
    return () => {
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
      const order: SceneId[] = ["aspen", "porsche", "park"]
      const index = order.indexOf(scene)
      const next = event.key === "ArrowRight" ? (index + 1) % order.length : (index + order.length - 1) % order.length
      const id = order[next]
      if (!id) return
      chooseScene(id)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [scene, touched, music])

  function onWheel(event: React.WheelEvent) {
    const world = apiRef.current
    if (!world) return
    world.view.tyaw = Math.max(-12, Math.min(12, world.view.tyaw + event.deltaY * 0.012))
    world.view.tpitch = Math.max(40, Math.min(55, world.view.tpitch - event.deltaX * 0.01))
  }

  return (
    <div className="flex h-dvh flex-col bg-[#241c22] lg:flex-row">
      <div className="min-h-0 flex-1" onWheel={onWheel}>
        <Stage
          sceneId={scene}
          themeId={theme}
          headline={headline}
          frame={frame}
          apiRef={apiRef}
          onReady={onReady}
        />
      </div>
      <Dock
        scene={scene}
        theme={theme}
        frame={frame}
        headline={headline}
        music={music}
        tilt={tilt}
        recording={recording}
        ready={ready}
        note={note}
        onScene={chooseScene}
        onTheme={setTheme}
        onFrame={setFrame}
        onHeadline={(value) => {
          setTouched(true)
          setHeadline(Array.from(value).slice(0, 42).join(""))
        }}
        onMusic={onMusic}
        onTilt={() => void onTilt()}
        onPng={onPng}
        onRecord={() => void onRecord()}
      />
    </div>
  )
}
