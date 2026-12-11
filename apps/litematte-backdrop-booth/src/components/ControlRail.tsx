import { useEffect, useState } from "react"
import type { ReactNode } from "react"

import { drawBackdrop } from "@/booth/backdrops"
import type { BackdropChoice, EngineSettings, PresetId } from "@/booth/types"
import { FRAMING_IDS, FRAMINGS, LOWER_THIRDS, PRESET_IDS, PRESET_LABELS } from "@/booth/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

type ControlRailProps = {
  settings: EngineSettings
  onPatch: (partial: Partial<EngineSettings>) => void
  onBackdrop: (choice: BackdropChoice) => void
  onUploadBackdrop: () => void
  backdropName: string | null
  backdropUrl: string | null
  split: number
  onSplit: (value: number) => void
  mic: boolean
  onMic: (value: boolean) => void
  recording: boolean
  recordClock: string
  canRecord: boolean
  ready: boolean
  onSnapshot: () => void
  onRecord: () => void
  maxRecordSeconds: number
}

function sliderValue(value: number | readonly number[]): number {
  return typeof value === "number" ? value : (value[0] ?? 0)
}

function useThumbs(): Partial<Record<PresetId, string>> {
  const [thumbs, setThumbs] = useState<Partial<Record<PresetId, string>>>({})
  useEffect(() => {
    let cancelled = false
    const paint = () => {
      if (cancelled) return
      const next: Partial<Record<PresetId, string>> = {}
      for (const id of PRESET_IDS) {
        const canvas = document.createElement("canvas")
        canvas.width = 240
        canvas.height = 135
        const ctx = canvas.getContext("2d")
        if (!ctx) continue
        drawBackdrop(ctx, id, canvas.width, canvas.height)
        next[id] = canvas.toDataURL("image/jpeg", 0.82)
      }
      setThumbs(next)
    }
    void document.fonts.ready.then(paint)
    return () => {
      cancelled = true
    }
  }, [])
  return thumbs
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-[11px] tracking-[0.22em] text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  )
}

export function ControlRail({
  settings,
  onPatch,
  onBackdrop,
  onUploadBackdrop,
  backdropName,
  backdropUrl,
  split,
  onSplit,
  mic,
  onMic,
  recording,
  recordClock,
  canRecord,
  ready,
  onSnapshot,
  onRecord,
  maxRecordSeconds,
}: ControlRailProps) {
  const thumbs = useThumbs()
  const solidColor = settings.backdrop.kind === "solid" ? settings.backdrop.color : "#FF3EA5"
  const presetId = settings.backdrop.kind === "preset" ? settings.backdrop.id : null

  return (
    <aside className="h-[48vh] w-full shrink-0 overflow-y-auto border-t border-border bg-card md:h-auto md:w-[340px] md:border-t-0 md:border-l">
      <div className="space-y-5 p-4">
        <Section title="Backdrop">
          <div className="grid grid-cols-3 gap-2">
            <Tile
              label="Blur"
              selected={settings.backdrop.kind === "blur"}
              onClick={() => onBackdrop({ kind: "blur" })}
            >
              <span className="absolute inset-0 bg-[#14080f]" />
              <span className="absolute inset-2 rounded-full bg-[#FF3EA5]/80 blur-md" />
            </Tile>
            {PRESET_IDS.map((id) => (
              <Tile
                key={id}
                label={PRESET_LABELS[id]}
                selected={presetId === id}
                onClick={() => onBackdrop({ kind: "preset", id })}
              >
                {thumbs[id] ? (
                  <img src={thumbs[id]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span className="absolute inset-0 bg-[#1a1014]" />
                )}
              </Tile>
            ))}
            <Tile
              label="Color"
              selected={settings.backdrop.kind === "solid"}
              onClick={() => onBackdrop({ kind: "solid", color: solidColor })}
            >
              <span className="absolute inset-0" style={{ background: solidColor }} />
            </Tile>
            <Tile
              label="Upload"
              selected={settings.backdrop.kind === "upload"}
              onClick={() => {
                if (backdropUrl) onBackdrop({ kind: "upload" })
                else onUploadBackdrop()
              }}
            >
              {backdropUrl ? (
                <img src={backdropUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 grid place-items-center bg-[#1a1014] text-[10px] tracking-wide text-[#F6F1E7] uppercase">
                  Image
                </span>
              )}
            </Tile>
          </div>
          {settings.backdrop.kind === "solid" ? (
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Solid color</span>
              <input
                type="color"
                value={solidColor}
                aria-label="Backdrop color"
                className="h-8 w-12 cursor-pointer rounded-md border border-border bg-transparent"
                onChange={(event) => onBackdrop({ kind: "solid", color: event.target.value })}
              />
            </label>
          ) : null}
          {settings.backdrop.kind === "upload" ? (
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs text-muted-foreground">{backdropName ?? "Your image"}</p>
              <Button type="button" size="sm" variant="outline" onClick={onUploadBackdrop}>
                Replace
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Upload stays in this tab. Nothing is sent anywhere.</p>
          )}
        </Section>

        <Separator />

        <Section title="Polish">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Edge softness ({settings.softness.toFixed(1)})
            </Label>
            <Slider
              min={0}
              max={6}
              step={0.5}
              value={[settings.softness]}
              onValueChange={(value) => onPatch({ softness: sliderValue(value) })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="mirror" className="text-muted-foreground">
              Mirror
            </Label>
            <Switch
              id="mirror"
              checked={settings.mirror}
              onCheckedChange={(checked) => onPatch({ mirror: checked })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              {split === 0 ? "Full matte" : split === 1 ? "Original only" : "Before / after"}
            </Label>
            <Slider
              min={0}
              max={1}
              step={0.01}
              value={[split]}
              aria-label="Before and after split"
              onValueChange={(value) => onSplit(sliderValue(value))}
            />
          </div>
        </Section>

        <Separator />

        <Section title="Lower third">
          <div className="flex items-center justify-between">
            <Label htmlFor="lower-third" className="text-muted-foreground">
              Burn into the export
            </Label>
            <Switch
              id="lower-third"
              checked={settings.lowerThird}
              onCheckedChange={(checked) => onPatch({ lowerThird: checked })}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {LOWER_THIRDS.map((preset) => {
              const active = settings.name === preset.name && settings.detail === preset.detail
              return (
                <Button
                  key={preset.id}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  onClick={() =>
                    onPatch({ lowerThird: true, name: preset.name, detail: preset.detail })
                  }
                >
                  {preset.name === "Turbo" ? "Turbo" : "Alicia"}
                </Button>
              )
            })}
          </div>
          <div className="space-y-2">
            <Label htmlFor="lt-name" className="text-xs text-muted-foreground">
              Name
            </Label>
            <Input
              id="lt-name"
              value={settings.name}
              maxLength={48}
              onChange={(event) => onPatch({ name: event.target.value })}
            />
            <Label htmlFor="lt-detail" className="text-xs text-muted-foreground">
              Detail
            </Label>
            <Input
              id="lt-detail"
              value={settings.detail}
              maxLength={48}
              onChange={(event) => onPatch({ detail: event.target.value })}
            />
          </div>
        </Section>

        <Separator />

        <Section title="Export">
          <div className="grid grid-cols-3 gap-2">
            {FRAMING_IDS.map((id) => (
              <Button
                key={id}
                type="button"
                size="sm"
                variant={settings.framing === id ? "default" : "outline"}
                onClick={() => onPatch({ framing: id })}
              >
                {FRAMINGS[id].label}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{FRAMINGS[settings.framing].hint}</p>
          <div className="flex items-center justify-between">
            <Label htmlFor="mic" className="text-muted-foreground">
              Mic on the take
            </Label>
            <Switch
              id="mic"
              checked={mic}
              disabled={recording}
              onCheckedChange={(checked) => onMic(checked)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={!ready} onClick={onSnapshot}>
              PNG snapshot
            </Button>
            <Button
              type="button"
              variant={recording ? "destructive" : "default"}
              disabled={!ready || !canRecord}
              onClick={onRecord}
            >
              {recording ? `Stop · ${recordClock}` : "Record WebM"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {canRecord
              ? `Up to ${maxRecordSeconds}s. The comparison line stays off the file.`
              : "This browser can't record WebM. Snapshots still download."}
          </p>
        </Section>

        <Separator />

        <p className="text-xs leading-relaxed text-muted-foreground">
          Matting by{" "}
          <a
            className="text-primary underline-offset-2 hover:underline"
            href="https://github.com/discipulab/LiteMatte"
          >
            LiteMatte
          </a>{" "}
          (MIT), on-device. Sample reel: Antoni Shkraba on Pexels.
        </p>
      </div>
    </aside>
  )
}

function Tile({
  label,
  selected,
  onClick,
  children,
}: {
  label: string
  selected: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative aspect-video overflow-hidden rounded-lg border text-left ${
        selected ? "border-primary ring-2 ring-primary" : "border-border"
      }`}
    >
      {children}
      <span className="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5 text-[9px] leading-tight tracking-wide text-[#F6F1E7] uppercase">
        {label}
      </span>
    </button>
  )
}
