import type { LoadState } from "@/engine/types"
import { WORLDS, type WorldId } from "@/engine/worlds"

interface LoadingOverlayProps {
  loads: Partial<Record<WorldId, LoadState>>
  firstWorld: WorldId
}

export function LoadingOverlay({ loads, firstWorld }: LoadingOverlayProps) {
  const load = loads[firstWorld]
  const percent = Math.round((load?.progress ?? 0) * 100)
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-neutral-950/95">
      <div className="flex items-end gap-1.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="inline-block size-3 animate-bounce rounded-full bg-sky-400/90"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-white/90">
          Opening {WORLDS[firstWorld].name}…
        </p>
        <p className="mt-1 text-xs text-white/50">
          downloading the scan ({percent}%)
        </p>
      </div>
      <div className="h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-sky-400/90 transition-[width] duration-300"
          style={{ width: `${Math.max(percent, 4)}%` }}
        />
      </div>
    </div>
  )
}
