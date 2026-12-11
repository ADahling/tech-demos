import { Badge } from "@/components/ui/badge"
import type { Backend, LoadState } from "@/engine/types"
import type { WorldDef, WorldId } from "@/engine/worlds"
import { WORLD_ORDER, WORLDS } from "@/engine/worlds"

interface StatusBarProps {
  backend: Backend | null
  fps: number
  world: WorldDef
  loads: Partial<Record<WorldId, LoadState>>
  traveling: boolean
}

export function StatusBar({ backend, fps, world, loads, traveling }: StatusBarProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
      <div className="flex max-w-[60%] flex-col gap-1">
        <h1 className="text-sm font-semibold tracking-wide text-white/90 drop-shadow sm:text-base">
          {traveling ? "whoosh…" : world.name}
        </h1>
        <p className="hidden text-xs text-white/55 sm:block">{world.tagline}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {WORLD_ORDER.map((id) => {
            const load = loads[id]
            const current = id === world.id
            return (
              <span
                key={id}
                className={`rounded-full px-2 py-0.5 text-[10px] leading-4 ${
                  current
                    ? "bg-white/90 font-medium text-neutral-900"
                    : load?.done
                      ? "bg-white/15 text-white/75"
                      : "bg-white/5 text-white/40"
                }`}
              >
                {WORLDS[id].name}
                {!load?.done && !current && (
                  <span className="ml-1 tabular-nums">
                    {load?.error ? "!" : `${Math.round((load?.progress ?? 0) * 100)}%`}
                  </span>
                )}
              </span>
            )
          })}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Badge
          variant="secondary"
          className="bg-white/10 text-[10px] uppercase tracking-widest text-white/80 backdrop-blur"
        >
          {backend === "webgpu" ? "WebGPU" : backend === "webgl2" ? "WebGL2" : "…"}
        </Badge>
        <Badge
          variant="secondary"
          className="w-16 justify-center bg-white/10 text-[10px] tabular-nums text-white/80 backdrop-blur"
        >
          {fps > 0 ? `${fps} fps` : "— fps"}
        </Badge>
      </div>
    </div>
  )
}
