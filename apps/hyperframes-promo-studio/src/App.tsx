import type { HyperframesPlayer } from "@hyperframes/player"
import { Download, ImagePlus, RotateCcw } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { studioAssets } from "@/promo/assets"
import { buildComposition } from "@/promo/composition"
import { detectExportKind, downloadBlob, exportClip, exportStill } from "@/promo/export"
import { photoFromFile } from "@/promo/photo"
import { PromoPlayer } from "@/promo/PromoPlayer"
import {
  DEFAULT_HEADLINE,
  DEFAULT_TAGLINE,
  FORMATS,
  STYLES,
  TURBO_HANDLE,
  type FormatId,
  type StyleId,
  formatById,
  styleById,
} from "@/promo/types"

type Job = {
  kind: "video" | "still"
  html: string
  width: number
  height: number
  filename: string
}

function useDebounced(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [delay, value])
  return debounced
}

function isStyleId(value: string): value is StyleId {
  return STYLES.some((style) => style.id === value)
}

function isFormatId(value: string): value is FormatId {
  return FORMATS.some((format) => format.id === value)
}

export default function App() {
  const files = useMemo(() => studioAssets(), [])
  const previewRef = useRef<HyperframesPlayer>(null)
  const captureRef = useRef<HyperframesPlayer>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [headlineDraft, setHeadlineDraft] = useState(DEFAULT_HEADLINE)
  const [taglineDraft, setTaglineDraft] = useState(DEFAULT_TAGLINE)
  const headline = useDebounced(headlineDraft, 180)
  const tagline = useDebounced(taglineDraft, 180)
  const [style, setStyle] = useState<StyleId>("playful")
  const [format, setFormat] = useState<FormatId>("story")
  const [photoUrl, setPhotoUrl] = useState(files.turboUrl)
  const [usingTurbo, setUsingTurbo] = useState(true)
  const [watermark, setWatermark] = useState(false)
  const [dropping, setDropping] = useState(false)
  const [photoNote, setPhotoNote] = useState<string | null>(null)
  const [job, setJob] = useState<Job | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [progressLabel, setProgressLabel] = useState("")
  const [exportNote, setExportNote] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const exportKind = useMemo(() => detectExportKind(), [])
  const frame = formatById(format)
  const look = styleById(style)

  const html = useMemo(
    () =>
      buildComposition(
        {
          headline,
          tagline,
          photoUrl,
          style,
          format,
          watermark,
        },
        files,
      ),
    [files, format, headline, photoUrl, style, tagline, watermark],
  )

  useEffect(() => {
    if (!job) return
    const player = captureRef.current
    if (!player) return
    const controller = new AbortController()
    let cancelled = false
    const report = (fraction: number, label: string) => {
      if (cancelled) return
      setProgress(fraction)
      setProgressLabel(label)
    }
    const run = async () => {
      try {
        if (job.kind === "video") {
          const result = await exportClip(player, {
            width: job.width,
            height: job.height,
            signal: controller.signal,
            onProgress: report,
          })
          if (cancelled) return
          downloadBlob(result.blob, `${job.filename}.${result.extension}`)
          setExportNote(result.note)
        } else {
          const blob = await exportStill(player, {
            width: job.width,
            height: job.height,
            signal: controller.signal,
            onProgress: report,
          })
          if (cancelled) return
          downloadBlob(blob, `${job.filename}.png`)
          setExportNote(null)
        }
        setExportError(null)
      } catch (error) {
        if (cancelled || (error instanceof DOMException && error.name === "AbortError")) return
        setExportNote(null)
        setExportError(error instanceof Error ? error.message : "The clip could not be saved.")
      } finally {
        if (!cancelled) {
          setProgress(null)
          setJob(null)
        }
      }
    }
    void run()
    return () => {
      cancelled = true
      controller.abort()
    }
  }, [job])

  async function takePhoto(file: File | undefined) {
    if (!file) return
    try {
      const next = await photoFromFile(file)
      setPhotoUrl(next)
      setUsingTurbo(false)
      setPhotoNote("Your photo stays on this device.")
    } catch (error) {
      setPhotoNote(error instanceof Error ? error.message : "That photo could not be used.")
    }
  }

  function beginExport(kind: Job["kind"]) {
    if (job) return
    const slug = `${style}-${format}`
    setExportError(null)
    setExportNote(null)
    setProgress(0)
    setProgressLabel(kind === "video" ? "Opening the promo" : "Saving a still")
    setJob({
      kind,
      html,
      width: frame.width,
      height: frame.height,
      filename: `dahling-promo-${slug}`,
    })
  }

  function replay() {
    const player = previewRef.current
    if (!player) return
    player.seek(0)
    player.play()
  }

  const busy = progress !== null

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <h1 className="wordmark">
            Dahling <i>Promo Studio</i>
          </h1>
          <p className="tag">A social clip, already in motion.</p>
        </div>
      </header>

      <div className="stage-wrap">
        <div
          className={dropping ? "stage-fit dropping" : "stage-fit"}
          style={{ ["--frame-w" as string]: frame.width, ["--frame-h" as string]: frame.height }}
          onDragEnter={(event) => {
            event.preventDefault()
            setDropping(true)
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setDropping(true)
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDropping(false)
            const file = event.dataTransfer.files[0]
            void takePhoto(file)
          }}
        >
          <PromoPlayer
            html={html}
            width={frame.width}
            height={frame.height}
            runtimeSrc={files.runtimeUrl}
            autoplay
            loop
            playerRef={previewRef}
          />
        </div>
      </div>

      <section className="deck" aria-label="Promo controls">
        <div className="field">
          <p className="field-label">Style</p>
          <ToggleGroup
            className="choices"
            value={[style]}
            onValueChange={(next) => {
              const picked = next[0]
              if (picked && isStyleId(picked)) setStyle(picked)
            }}
          >
            {STYLES.map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="hint">{look.hint}</p>
        </div>

        <div className="field">
          <p className="field-label">Size</p>
          <ToggleGroup
            className="choices"
            value={[format]}
            onValueChange={(next) => {
              const picked = next[0]
              if (picked && isFormatId(picked)) setFormat(picked)
            }}
          >
            {FORMATS.map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className="hint">
            {frame.hint} · {frame.width}×{frame.height}
          </p>
        </div>

        <Separator />

        <div className="field">
          <Label className="field-label" htmlFor="headline">
            Headline
          </Label>
          <Input
            id="headline"
            value={headlineDraft}
            maxLength={42}
            onChange={(event) => setHeadlineDraft(event.target.value)}
          />
        </div>

        <div className="field">
          <Label className="field-label" htmlFor="tagline">
            Tagline
          </Label>
          <Textarea
            id="tagline"
            value={taglineDraft}
            maxLength={80}
            rows={2}
            onChange={(event) => setTaglineDraft(event.target.value)}
          />
        </div>

        <div className="field">
          <p className="field-label">Photo</p>
          <div className="row-actions">
            <Button type="button" variant="outline" disabled={busy} onClick={() => fileRef.current?.click()}>
              <ImagePlus />
              Choose a photo
            </Button>
            {usingTurbo ? null : (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setPhotoUrl(files.turboUrl)
                  setUsingTurbo(true)
                  setPhotoNote("Turbo is back in the frame.")
                }}
              >
                Use Turbo
              </Button>
            )}
          </div>
          <input
            ref={fileRef}
            className="file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => {
              const file = event.target.files?.[0]
              void takePhoto(file)
              event.target.value = ""
            }}
          />
          <p className="hint">
            {photoNote ?? "Drop a photo on the preview, or keep Turbo. Nothing is uploaded."}
          </p>
        </div>

        <div className="switch-row">
          <div>
            <Label className="field-label" htmlFor="watermark">
              Turbo badge
            </Label>
            <p className="hint">Round mark and {TURBO_HANDLE}. Leave it off for a clean promo.</p>
          </div>
          <Switch
            id="watermark"
            checked={watermark}
            disabled={busy}
            onCheckedChange={setWatermark}
          />
        </div>

        <Separator />

        <div className="row-actions">
          <Button type="button" variant="outline" disabled={busy} onClick={replay}>
            <RotateCcw />
            Replay
          </Button>
        </div>

        <Button
          type="button"
          className="download"
          disabled={busy || exportKind === "none"}
          onClick={() => beginExport("video")}
        >
          <Download />
          {busy && job?.kind === "video" ? progressLabel : "Download clip"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="download"
          disabled={busy}
          onClick={() => beginExport("still")}
        >
          Save a still
        </Button>

        {progress !== null ? (
          <div
            className="meter"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label={progressLabel}
          >
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        ) : null}

        <p className="status" aria-live="polite">
          {progress !== null ? progressLabel : (exportNote ?? "")}
        </p>
        {exportError ? (
          <p className="status error" role="alert">
            {exportError}
          </p>
        ) : null}
        {exportKind === "none" ? (
          <p className="hint">
            This browser can save a PNG still. A video file needs Chrome, Edge, or Safari.
          </p>
        ) : null}

        <p className="fineprint">
          The player, the composition timing, and GSAP are HyperFrames by HeyGen. The looks, the
          studio, and the in-browser download are Dahling glue. Official MP4 rendering needs Node,
          so this page paints the frames here.
        </p>
      </section>

      {job ? (
        <div className="capture-host" style={{ width: job.width, height: job.height }} aria-hidden="true">
          <PromoPlayer
            html={job.html}
            width={job.width}
            height={job.height}
            runtimeSrc={files.runtimeUrl}
            autoplay={false}
            loop={false}
            playerRef={captureRef}
          />
        </div>
      ) : null}
    </div>
  )
}
