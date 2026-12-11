import { Camera, Video } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  SCENES,
  THEME_CHOICES,
  type FrameId,
  type SceneId,
  type ThemeId,
} from "@/world/catalog"
import { HEADLINE_MAX } from "@/world/headline"

type DockProps = {
  scene: SceneId
  theme: ThemeId
  frame: FrameId
  headline: string
  music: boolean
  tilt: boolean
  recording: boolean
  ready: boolean
  note: string
  onScene: (id: SceneId) => void
  onTheme: (id: ThemeId) => void
  onFrame: (id: FrameId) => void
  onHeadline: (value: string) => void
  onMusic: (on: boolean) => void
  onTilt: () => void
  onPng: () => void
  onRecord: () => void
}

export function Dock({
  scene,
  theme,
  frame,
  headline,
  music,
  tilt,
  recording,
  ready,
  note,
  onScene,
  onTheme,
  onFrame,
  onHeadline,
  onMusic,
  onTilt,
  onPng,
  onRecord,
}: DockProps) {
  const busy = !ready || recording
  return (
    <aside className="flex max-h-[46dvh] w-full shrink-0 flex-col overflow-y-auto border-[#e4d5c4] bg-[#fff8ee] text-[#2a1c22] lg:max-h-none lg:w-[22rem] lg:border-l">
      <div className="px-5 pt-5 pb-3">
        <p className="text-[11px] tracking-[0.22em] text-[#ff3ea5] uppercase">Dahling Digital</p>
        <h1 className="font-serif text-3xl leading-none italic">Dahling Dreams</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6a5348]">
          A pop-up paper book for a still or a Reel. Edit the line, pick a page, save it.
        </p>
      </div>
      <Separator />
      <div className="flex flex-col gap-1 px-3 py-3">
        {SCENES.map((page) => {
          const on = page.id === scene
          return (
            <button
              key={page.id}
              type="button"
              disabled={busy}
              onClick={() => onScene(page.id)}
              className={`flex items-baseline gap-3 rounded-lg px-2 py-2 text-left transition-colors disabled:opacity-50 ${on ? "bg-[#ff3ea5] text-[#fff6ea]" : "hover:bg-[#f3e6d4]"}`}
            >
              <span className="w-7 font-serif text-lg italic">{page.index}</span>
              <span>
                <span className="block text-sm font-medium">{page.title}</span>
                <span className={`block text-xs ${on ? "text-[#fff6ea]/80" : "text-[#6a5348]"}`}>{page.blurb}</span>
              </span>
            </button>
          )
        })}
      </div>
      <Separator />
      <div className="flex flex-col gap-4 px-5 py-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="headline">Banner line</Label>
          <Input
            id="headline"
            value={headline}
            maxLength={HEADLINE_MAX + 8}
            disabled={busy}
            onChange={(event) => onHeadline(event.target.value)}
            className="font-serif text-lg italic"
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Paper color</p>
          <div className="flex gap-2">
            {THEME_CHOICES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                title={choice.label}
                disabled={busy}
                aria-label={choice.label}
                aria-pressed={theme === choice.id}
                onClick={() => onTheme(choice.id)}
                className={`size-9 rounded-full border-2 disabled:opacity-50 ${theme === choice.id ? "border-[#ff3ea5]" : "border-[#e4d5c4]"}`}
                style={{ background: choice.swatch }}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="music">Paper music</Label>
          <Switch id="music" checked={music} disabled={!ready} onCheckedChange={onMusic} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="tilt">Tilt to look</Label>
          <Switch id="tilt" checked={tilt} disabled={!ready} onCheckedChange={() => onTilt()} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Frame</p>
          <Tabs value={frame} onValueChange={(value) => onFrame(frameFrom(value))}>
            <TabsList className="w-full">
              <TabsTrigger value="stage" disabled={busy} className="flex-1">Stage</TabsTrigger>
              <TabsTrigger value="square" disabled={busy} className="flex-1">1:1</TabsTrigger>
              <TabsTrigger value="reel" disabled={busy} className="flex-1">9:16</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={onPng}>
            <Camera />
            Save PNG
          </Button>
          <Button type="button" disabled={busy} onClick={onRecord}>
            <Video />
            {recording ? "Recording" : "Record 8s"}
          </Button>
        </div>
        {note ? <p className="text-xs leading-relaxed text-[#6a5348]">{note}</p> : null}
      </div>
      <p className="mt-auto px-5 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] text-[11px] leading-relaxed text-[#6a5348]">
        Paper engine from{" "}
        <a className="underline" href="https://github.com/xikhar/papercraft">
          Papercraft
        </a>
        . Folded here for Dahling Digital.
      </p>
    </aside>
  )
}

function frameFrom(value: string): FrameId {
  switch (value) {
    case "stage":
    case "square":
    case "reel":
      return value
    default:
      return "stage"
  }
}
