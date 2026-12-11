import { useRef } from "react"
import type { ReactNode } from "react"
import { Camera, CircleStop, Download, RotateCcw, Shield, Video } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { FABRIC_ORDER, FABRICS } from "@/studio/fabrics"
import { BACKGROUND_ORDER, BACKGROUNDS, PROP_ORDER, PROPS } from "@/studio/props"
import type { BackgroundId, FabricId, FrameId, PropId } from "@/studio/types"

export interface PanelState {
  fabric: FabricId
  color: string
  text: string
  imageName: string | null
  prop: PropId
  background: BackgroundId
  windEnabled: boolean
  windStrength: number
  gravityScale: number
  frame: FrameId
  recording: boolean
}

export interface PanelHandlers {
  onFabric: (id: FabricId) => void
  onColor: (color: string) => void
  onText: (text: string) => void
  onImage: (file: File | null) => void
  onProp: (id: PropId) => void
  onBackground: (id: BackgroundId) => void
  onWindEnabled: (enabled: boolean) => void
  onWindStrength: (strength: number) => void
  onGravity: (scale: number) => void
  onFrame: (frame: FrameId) => void
  onSnapshot: () => void
  onRecord: (seconds: number) => void
  onStopRecording: () => void
  onReset: () => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-serif text-base tracking-wide text-primary">{title}</h2>
      {children}
    </section>
  )
}

function single<T extends string>(handler: (value: T) => void) {
  return (value: unknown[]) => {
    if (value.length > 0) handler(value[0] as T)
  }
}

const FRAMES: { id: FrameId; label: string }[] = [
  { id: "wide", label: "Wide" },
  { id: "square", label: "1:1" },
  { id: "vertical", label: "9:16" },
]

export function ControlPanel({
  state,
  on,
  disabled = false,
}: {
  state: PanelState
  on: PanelHandlers
  disabled?: boolean
}) {
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <div
      className="flex h-full flex-col gap-5 overflow-y-auto p-5 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50"
      data-disabled={disabled}
      aria-disabled={disabled}
    >
      <Section title="Fabric">
        <ToggleGroup
          variant="outline"
          size="sm"
          className="flex-wrap"
          value={[state.fabric]}
          onValueChange={single<FabricId>(on.onFabric)}
        >
          {FABRIC_ORDER.map((id) => (
            <ToggleGroupItem key={id} value={id} title={FABRICS[id].tagline}>
              {FABRICS[id].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex items-center gap-3">
          <Label htmlFor="cloth-color" className="text-muted-foreground">
            Color
          </Label>
          <input
            id="cloth-color"
            type="color"
            value={state.color}
            onChange={(event) => on.onColor(event.target.value)}
            className="h-8 w-14 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
          />
          <span className="text-xs text-muted-foreground uppercase">{state.color}</span>
        </div>
      </Section>

      <Separator />

      <Section title="Print">
        <div className="space-y-2">
          <Label htmlFor="print-text" className="text-muted-foreground">
            Text on the cloth
          </Label>
          <Input
            id="print-text"
            value={state.text}
            maxLength={28}
            placeholder="Dahling"
            onChange={(event) => on.onText(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInput.current?.click()}
            >
              Upload logo / photo
            </Button>
            {state.imageName ? (
              <Button variant="ghost" size="sm" onClick={() => on.onImage(null)}>
                Remove
              </Button>
            ) : null}
          </div>
          {state.imageName ? (
            <p className="truncate text-xs text-muted-foreground">{state.imageName}</p>
          ) : null}
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="size-3.5 shrink-0 text-primary" />
            Stays on your device — never uploaded.
          </p>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null
              on.onImage(file)
              event.target.value = ""
            }}
          />
        </div>
        {state.fabric === "jelly" ? (
          <p className="text-xs text-muted-foreground italic">
            Prints apply to woven fabrics — jelly wears only its color.
          </p>
        ) : null}
      </Section>

      <Separator />

      <Section title="Scene">
        <div className="space-y-2">
          <Label className="text-muted-foreground">Drop it onto</Label>
          <ToggleGroup
            variant="outline"
            size="sm"
            className="flex-wrap"
            value={[state.prop]}
            onValueChange={single<PropId>(on.onProp)}
          >
            {PROP_ORDER.map((id) => (
              <ToggleGroupItem key={id} value={id}>
                {PROPS[id].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="space-y-2">
          <Label className="text-muted-foreground">Backdrop</Label>
          <ToggleGroup
            variant="outline"
            size="sm"
            className="flex-wrap"
            value={[state.background]}
            onValueChange={single<BackgroundId>(on.onBackground)}
          >
            {BACKGROUND_ORDER.map((id) => (
              <ToggleGroupItem key={id} value={id}>
                {BACKGROUNDS[id].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="wind-switch" className="text-muted-foreground">
            Wind
          </Label>
          <Switch
            id="wind-switch"
            checked={state.windEnabled}
            onCheckedChange={on.onWindEnabled}
          />
        </div>
        {state.windEnabled ? (
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Breeze → gale ({Math.round(state.windStrength * 100)}%)
            </Label>
            <Slider
              min={0}
              max={1}
              step={0.01}
              value={[state.windStrength]}
              onValueChange={(value) => {
                const v = Array.isArray(value) ? value[0] : value
                on.onWindStrength(v as number)
              }}
            />
          </div>
        ) : null}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Gravity ({state.gravityScale.toFixed(2)}×)
          </Label>
          <Slider
            min={0.05}
            max={2}
            step={0.05}
            value={[state.gravityScale]}
            onValueChange={(value) => {
              const v = Array.isArray(value) ? value[0] : value
              on.onGravity(v as number)
            }}
          />
        </div>
        <Button variant="secondary" size="sm" onClick={on.onReset}>
          <RotateCcw data-slot="icon" />
          Drop it again
        </Button>
      </Section>

      <Separator />

      <Section title="Capture">
        <div className="space-y-2">
          <Label className="text-muted-foreground">Framing</Label>
          <ToggleGroup
            variant="outline"
            size="sm"
            value={[state.frame]}
            onValueChange={single<FrameId>(on.onFrame)}
          >
            {FRAMES.map(({ id, label }) => (
              <ToggleGroupItem key={id} value={id}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="text-xs text-muted-foreground">
            1:1 for the feed, 9:16 for Reels & Shorts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={on.onSnapshot}>
            <Camera data-slot="icon" />
            Snapshot PNG
          </Button>
          {state.recording ? (
            <Button size="sm" variant="destructive" onClick={on.onStopRecording}>
              <CircleStop data-slot="icon" />
              Stop & save
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => on.onRecord(5)}>
                <Video data-slot="icon" />
                5s clip
              </Button>
              <Button size="sm" variant="outline" onClick={() => on.onRecord(10)}>
                <Video data-slot="icon" />
                10s clip
              </Button>
            </>
          )}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Download className="size-3.5 shrink-0 text-primary" />
          Saves a WebM straight to your downloads.
        </p>
      </Section>
    </div>
  )
}
