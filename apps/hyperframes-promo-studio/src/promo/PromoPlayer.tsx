import type { HyperframesPlayer } from "@hyperframes/player"
import { useLayoutEffect, type RefObject } from "react"
import "@hyperframes/player"

type PromoPlayerProps = {
  html: string
  width: number
  height: number
  runtimeSrc: string
  autoplay: boolean
  loop: boolean
  playerRef: RefObject<HyperframesPlayer | null>
}

export function PromoPlayer({
  html,
  width,
  height,
  runtimeSrc,
  autoplay,
  loop,
  playerRef,
}: PromoPlayerProps) {
  useLayoutEffect(() => {
    const player = playerRef.current
    if (!player) return
    player.muted = true
    player.loop = loop
    const start = () => {
      if (autoplay) player.play()
    }
    player.addEventListener("ready", start)
    if (player.ready) start()
    return () => player.removeEventListener("ready", start)
  }, [autoplay, html, loop, playerRef])

  return (
    <hyperframes-player
      ref={playerRef}
      srcdoc={html}
      width={String(width)}
      height={String(height)}
      muted
      autoplay={autoplay || undefined}
      loop={loop || undefined}
      runtime-src={runtimeSrc}
    />
  )
}
