import { useRef } from "react"
import { Camera, Clapperboard, Upload } from "lucide-react"

import { useBooth } from "@/booth/useBooth"
import type { SourceKind } from "@/booth/types"
import { assertNever } from "@/booth/types"
import { ControlRail } from "@/components/ControlRail"
import { Button } from "@/components/ui/button"
import { Viewfinder } from "@/components/Viewfinder"

function sourceLabel(source: SourceKind, mediaName: string | null): string {
  switch (source) {
    case "sample":
      return "Sample reel"
    case "camera":
      return "Camera"
    case "video":
      return mediaName ?? "Your video"
    case "image":
      return mediaName ?? "Your photo"
    default:
      return assertNever(source)
  }
}

export default function App() {
  const stageRef = useRef<HTMLDivElement>(null)
  const booth = useBooth()

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 md:px-5">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-2xl text-primary italic">Backdrop Booth</h1>
          <span className="text-[11px] tracking-[0.28em] text-muted-foreground uppercase">
            Dahling Digital
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {booth.recording ? (
            <span className="flex items-center gap-1.5 text-destructive">
              <span className="rec-dot size-2 rounded-full bg-destructive" />
              REC {booth.recordClock}
            </span>
          ) : null}
          <span className="tabular-nums">{booth.phase === "ready" ? `${booth.fps} fps` : "— fps"}</span>
          <span className="hidden sm:inline">LiteMatte · in the browser</span>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3 md:px-5">
        <Button
          type="button"
          className="h-12 min-w-44 flex-1 font-serif text-base"
          onClick={() => void booth.startCamera()}
        >
          <Camera />
          {booth.source === "camera" ? "Stop camera" : "Start camera"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 min-w-44 flex-1"
          onClick={booth.openMediaPicker}
        >
          <Upload />
          Upload a video or photo
        </Button>
        <Button
          type="button"
          variant={booth.source === "sample" ? "secondary" : "outline"}
          className="h-12"
          onClick={booth.showSample}
        >
          <Clapperboard />
          Sample reel
        </Button>
      </div>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <Viewfinder
          stageRef={stageRef}
          finderRef={booth.finderRef}
          videoRef={booth.videoRef}
          beforeRef={booth.beforeRef}
          afterRef={booth.afterRef}
          glRef={booth.glRef}
          posterUrl={booth.posterUrl}
          phase={booth.phase}
          framing={booth.settings.framing}
          split={booth.split}
          onSplit={booth.setSplit}
          recording={booth.recording}
          sourceLabel={sourceLabel(booth.source, booth.mediaName)}
          notices={booth.notices}
          onDismiss={booth.dismissNotice}
          needsGesture={booth.needsGesture}
          onPlay={booth.playGesture}
        />
        <ControlRail
          settings={booth.settings}
          onPatch={booth.patch}
          onBackdrop={booth.setBackdrop}
          onUploadBackdrop={booth.openBackdropPicker}
          backdropName={booth.backdropName}
          backdropUrl={booth.backdropUrl}
          split={booth.split}
          onSplit={booth.setSplit}
          mic={booth.mic}
          onMic={booth.setMic}
          recording={booth.recording}
          recordClock={booth.recordClock}
          canRecord={booth.canRecord}
          ready={booth.phase === "ready"}
          onSnapshot={() => void booth.snapshot()}
          onRecord={() => void booth.toggleRecord()}
          maxRecordSeconds={booth.maxRecordSeconds}
        />
      </main>

      <input
        ref={booth.mediaInputRef}
        type="file"
        accept="video/*,image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          void booth.onMediaFile(file)
        }}
      />
      <input
        ref={booth.backdropInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          void booth.onBackdropFile(file)
        }}
      />
    </div>
  )
}
