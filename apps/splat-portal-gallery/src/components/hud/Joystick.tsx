import { useEffect, useRef, useState } from "react"

const RADIUS = 44

/** On-screen movement stick, shown only on coarse-pointer (touch) devices. */
export function Joystick({
  onChange,
}: {
  onChange: (x: number, y: number) => void
}) {
  const [coarse] = useState(
    () => window.matchMedia("(pointer: coarse)").matches,
  )
  const baseRef = useRef<HTMLDivElement>(null)
  const nubRef = useRef<HTMLDivElement>(null)
  const pointerId = useRef<number | null>(null)

  useEffect(() => {
    if (!coarse) return
    const base = baseRef.current
    const nub = nubRef.current
    if (!base || !nub) return

    const setNub = (dx: number, dy: number) => {
      nub.style.transform = `translate(${dx}px, ${dy}px)`
    }

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointerId.current) return
      const rect = base.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      let dx = event.clientX - cx
      let dy = event.clientY - cy
      const length = Math.hypot(dx, dy)
      if (length > RADIUS) {
        dx = (dx / length) * RADIUS
        dy = (dy / length) * RADIUS
      }
      setNub(dx, dy)
      onChange(dx / RADIUS, -dy / RADIUS)
    }
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointerId.current) return
      pointerId.current = null
      setNub(0, 0)
      onChange(0, 0)
    }
    const start = (event: PointerEvent) => {
      pointerId.current = event.pointerId
      base.setPointerCapture(event.pointerId)
      move(event)
    }

    base.addEventListener("pointerdown", start)
    base.addEventListener("pointermove", move)
    base.addEventListener("pointerup", end)
    base.addEventListener("pointercancel", end)
    return () => {
      base.removeEventListener("pointerdown", start)
      base.removeEventListener("pointermove", move)
      base.removeEventListener("pointerup", end)
      base.removeEventListener("pointercancel", end)
    }
  }, [coarse, onChange])

  if (!coarse) return null

  return (
    <div
      ref={baseRef}
      className="absolute bottom-6 left-5 size-28 touch-none rounded-full border border-white/15 bg-white/5 backdrop-blur-sm"
      aria-label="Movement joystick"
      role="application"
    >
      <div
        ref={nubRef}
        className="pointer-events-none absolute left-1/2 top-1/2 -ml-6 -mt-6 size-12 rounded-full bg-white/25 shadow-inner transition-transform duration-75"
      />
    </div>
  )
}
