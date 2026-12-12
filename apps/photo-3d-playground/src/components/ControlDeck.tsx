import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FRAMES, type FrameId } from "@/playground/brand"
import type { ThrowKind } from "@/playground/balls"

export type DeckState = {
  relight: number
  lightAngle: number
  spots: boolean
  throwKind: ThrowKind
  frame: FrameId
  watermark: boolean
  recording: boolean
  secondsLeft: number
  busy: boolean
  canRecord: boolean
  backend: "webgpu" | "webgl" | "starting"
  message: string
}

function backendLabel(backend: DeckState["backend"]): string {
  switch (backend) {
    case "webgpu":
      return "Drawing with WebGPU"
    case "webgl":
      return "Drawing with WebGL"
    case "starting":
      return "Starting the studio"
    default: {
      const never: never = backend
      return never
    }
  }
}

function single<T extends string>(handler: (value: T) => void) {
  return (value: unknown[]) => {
    const next = value[0]
    if (typeof next === "string") handler(next as T)
  }
}

export function ControlDeck({
  state,
  onRelight,
  onLightAngle,
  onSpots,
  onThrowKind,
  onFrame,
  onWatermark,
  onPick,
  onRecord,
  onSnapshot,
}: {
  state: DeckState
  onRelight: (value: number) => void
  onLightAngle: (value: number) => void
  onSpots: (value: boolean) => void
  onThrowKind: (value: ThrowKind) => void
  onFrame: (value: FrameId) => void
  onWatermark: (value: boolean) => void
  onPick: () => void
  onRecord: () => void
  onSnapshot: () => void
}) {
  const locked = state.busy || state.recording
  return (
    <div
      className="flex flex-col gap-3 overflow-y-auto p-4 md:gap-5 md:p-5"
      data-disabled={locked}
      aria-disabled={locked}
    >
      <section className="space-y-2">
        <h2 className="font-serif text-base tracking-wide text-primary">Photo</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Drop a picture on the stage, or pick one from this device. It never leaves the browser.
        </p>
        <Button type="button" variant="outline" className="w-full" disabled={locked} onClick={onPick}>
          Use another photo
        </Button>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-base tracking-wide text-primary">Throw</h2>
        <p className="text-xs text-muted-foreground">Tap the picture. Drag to orbit.</p>
        <ToggleGroup
          variant="outline"
          size="sm"
          className="w-full"
          value={[state.throwKind]}
          onValueChange={single<ThrowKind>(onThrowKind)}
          disabled={locked}
        >
          <ToggleGroupItem value="glow" className="flex-1">
            Glow ball
          </ToggleGroupItem>
          <ToggleGroupItem value="paint" className="flex-1">
            Paint
          </ToggleGroupItem>
        </ToggleGroup>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-base tracking-wide text-primary">Light</h2>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Key light ({Math.round(state.relight * 100)}%)</Label>
          <Slider
            min={0}
            max={1}
            step={0.01}
            value={[state.relight]}
            disabled={locked}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value
              if (typeof next === "number") onRelight(next)
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Light angle ({Math.round(state.lightAngle)}°)</Label>
          <Slider
            min={0}
            max={360}
            step={1}
            value={[state.lightAngle]}
            disabled={locked}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value
              if (typeof next === "number") onLightAngle(next)
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="spots" className="text-xs text-muted-foreground">
            Pink, cream, and gold spots
          </Label>
          <Switch id="spots" checked={state.spots} disabled={locked} onCheckedChange={onSpots} />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-base tracking-wide text-primary">Export</h2>
        <ToggleGroup
          variant="outline"
          size="sm"
          value={[state.frame]}
          onValueChange={single<FrameId>(onFrame)}
          disabled={locked}
        >
          {(Object.keys(FRAMES) as FrameId[]).map((id) => (
            <ToggleGroupItem key={id} value={id}>
              {FRAMES[id].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Button type="button" size="lg" className="w-full" disabled={locked || !state.canRecord} onClick={onRecord}>
          {state.recording ? `Recording ${state.secondsLeft}s` : "Record 10s clip"}
        </Button>
        <Button type="button" variant="secondary" className="w-full" disabled={locked} onClick={onSnapshot}>
          Save PNG snapshot
        </Button>
        {!state.canRecord ? (
          <p className="text-xs text-muted-foreground">This browser cannot record WebM. A PNG snapshot still works.</p>
        ) : null}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="mark" className="text-xs text-muted-foreground">
            Show Turbo on the preview
          </Label>
          <Switch id="mark" checked={state.watermark} onCheckedChange={onWatermark} />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Clips and snapshots always keep the Turbo badge and @turbo_thefrenchbulldog.
        </p>
      </section>

      {state.message ? <p className="text-xs leading-relaxed text-primary">{state.message}</p> : null}
      <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
        {backendLabel(state.backend)}
      </p>
    </div>
  )
}
