import { useEffect, useState, type CSSProperties } from "react"

import { Editable } from "@/components/Editable"
import type { Theme } from "@/lib/themes"
import { onAccent } from "@/lib/themes"
import type { Aspect, Slide, SlideItem } from "@/lib/types"
import { pad2, stageSize } from "@/lib/types"

type SlideViewProps = {
  slide: Slide
  theme: Theme
  accent: string
  aspect: Aspect
  index: number
  total: number
  deckName: string
  editable: boolean
  still: boolean
  animateStat: boolean
  direction: -1 | 1
  onPatch: (patch: Partial<Slide>) => void
  onPatchItem: (itemId: string, patch: Partial<SlideItem>) => void
  onAddItem: () => void
  onRemoveItem: (itemId: string) => void
  onImageFile: (file: File) => void
  onClearImage: () => void
}

const TABS = ["#98d4bb", "#c7b8ea", "#f4b8c5", "#a8d8ea", "#ffe6a7"]

function Motif({ motif, index, accent }: { motif: Theme["motif"]; index: number; accent: string }) {
  switch (motif) {
    case "dahling":
      return <div className="motif dahling-wash" />
    case "signal":
      return <div className="motif ghost-index">{pad2(index + 1)}</div>
    case "electric":
      return <div className="motif electric-band" />
    case "botanical":
      return (
        <div className="motif blooms">
          <span className="blob blob-a" />
          <span className="blob blob-b" />
          <span className="blob blob-c" />
          <span className="stem" />
        </div>
      )
    case "notebook":
      return (
        <div className="motif">
          <span className="holes" aria-hidden />
          <span className="tabs" aria-hidden>
            {TABS.map((color, tab) => (
              <i key={color} style={{ background: tab === index % TABS.length ? accent : color }} />
            ))}
          </span>
        </div>
      )
    case "editorial":
      return (
        <div className="motif editorial-marks" aria-hidden>
          <span className="ring" />
          <span className="rule" />
          <span className="dot" />
        </div>
      )
    case "paper":
      return <div className="motif paper-rule" aria-hidden />
    case "swiss":
      return (
        <div className="motif">
          <span className="swiss-grid" aria-hidden />
          <span className="swiss-square" aria-hidden />
          <span className="ghost-index">{pad2(index + 1)}</span>
        </div>
      )
    default: {
      const exhaustive: never = motif
      return exhaustive
    }
  }
}

function StatFigure({ value, animate }: { value: string; animate: boolean }) {
  const [shown, setShown] = useState(value)
  if (!animate && shown !== value) setShown(value)

  useEffect(() => {
    const match = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value)
    if (!animate || !match) return
    const prefix = match[1] ?? ""
    const target = Number.parseFloat(match[2] ?? "0")
    const suffix = match[3] ?? ""
    const integer = !match[2]?.includes(".")
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900)
      const eased = 1 - (1 - t) ** 3
      const current = target * eased
      const figure = integer ? String(Math.round(current)) : current.toFixed(1)
      setShown(`${prefix}${figure}${suffix}`)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [animate, value])

  return <div className="stat-num reveal">{shown}</div>
}

function Text({
  editable,
  value,
  placeholder,
  className,
  multiline,
  onChange,
}: {
  editable: boolean
  value: string
  placeholder: string
  className: string
  multiline?: boolean
  onChange: (value: string) => void
}) {
  if (!editable) {
    if (!value) return null
    return <div className={className}>{value}</div>
  }
  return (
    <Editable
      className={className}
      value={value}
      placeholder={placeholder}
      multiline={multiline}
      onChange={onChange}
    />
  )
}

export function SlideView(props: SlideViewProps) {
  const { slide, theme, accent, aspect, index, total, deckName, editable, still, direction } = props
  const { w, h } = stageSize(aspect)
  const inkOnAccent = onAccent(accent)

  const takeFile = (file: File | undefined) => {
    if (file && file.type.startsWith("image/")) props.onImageFile(file)
  }

  return (
    <article
      className={[
        "slide",
        `motif-${theme.motif}`,
        `layout-${slide.layout}`,
        `aspect-${aspect.replace(":", "")}`,
        still ? "is-still" : "",
        editable ? "is-editing" : "",
        direction < 0 ? "from-prev" : "from-next",
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          width: w,
          height: h,
          "--bg": theme.bg,
          "--ink": theme.ink,
          "--muted": theme.muted,
          "--accent": accent,
          "--on-accent": inkOnAccent,
          "--paper": theme.paper,
          "--font-display": `"${theme.display}", serif`,
          "--font-body": `"${theme.body}", sans-serif`,
        } as CSSProperties
      }
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}. ${slide.title || slide.quote || "Slide"}`}
    >
      <Motif motif={theme.motif} index={index} accent={accent} />
      <div className="slide-pad">{renderLayout(props, takeFile)}</div>
      <footer className="slide-foot">
        <span>{deckName}</span>
        <span>
          {pad2(index + 1)} / {pad2(total)}
        </span>
      </footer>
    </article>
  )
}

function renderLayout(props: SlideViewProps, takeFile: (file: File | undefined) => void) {
  const { slide, editable } = props
  const patch = props.onPatch
  switch (slide.layout) {
    case "title":
      return (
        <div className="stack">
          <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
          <Text editable={editable} className="display reveal" value={slide.title} placeholder="Title" onChange={(title) => patch({ title })} />
          <Text editable={editable} className="subtitle reveal" value={slide.subtitle} placeholder="Subtitle" multiline onChange={(subtitle) => patch({ subtitle })} />
          <Text editable={editable} className="body reveal" value={slide.body} placeholder="A supporting line" multiline onChange={(body) => patch({ body })} />
        </div>
      )
    case "stat":
      return (
        <div className="stack stat-stack">
          <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
          {editable ? (
            <Text editable className="stat-num reveal" value={slide.stat} placeholder="14" onChange={(stat) => patch({ stat })} />
          ) : (
            <StatFigure value={slide.stat} animate={props.animateStat} />
          )}
          <Text editable={editable} className="stat-label reveal" value={slide.statLabel} placeholder="What the number means" multiline onChange={(statLabel) => patch({ statLabel })} />
          <Text editable={editable} className="subtitle reveal" value={slide.title} placeholder="Short title" onChange={(title) => patch({ title })} />
        </div>
      )
    case "quote":
      return (
        <div className="stack quote-stack">
          <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
          <div className="quote-mark reveal" aria-hidden>
            “
          </div>
          <Text editable={editable} className="quote-text reveal" value={slide.quote} placeholder="The sentence" multiline onChange={(quote) => patch({ quote })} />
          <Text editable={editable} className="attribution reveal" value={slide.attribution} placeholder="Who said it" onChange={(attribution) => patch({ attribution })} />
        </div>
      )
    case "image-text":
      return (
        <div className="image-split">
          <div
            className="image-frame reveal"
            onDragOver={(event) => {
              if (!editable) return
              event.preventDefault()
            }}
            onDrop={(event) => {
              if (!editable) return
              event.preventDefault()
              takeFile(event.dataTransfer.files[0])
            }}
          >
            {slide.image ? (
              <img src={slide.image} alt={slide.imageAlt || slide.title} draggable={false} />
            ) : (
              <div className="poster">
                <span className="poster-block" />
                <span className="poster-slash" />
                <span className="poster-caption">{editable ? "Drop a photo" : slide.kicker || "Dahling"}</span>
              </div>
            )}
            {editable && (
              <label className="edit-only image-btn">
                {slide.image ? "Replace photo" : "Add a photo"}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    takeFile(event.target.files?.[0])
                    event.target.value = ""
                  }}
                />
              </label>
            )}
            {editable && slide.image && (
              <button type="button" className="edit-only image-clear" onClick={props.onClearImage}>
                Remove
              </button>
            )}
          </div>
          <div className="stack">
            <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
            <Text editable={editable} className="display display-sm reveal" value={slide.title} placeholder="Title" onChange={(title) => patch({ title })} />
            <Text editable={editable} className="body reveal" value={slide.body} placeholder="The point of the picture" multiline onChange={(body) => patch({ body })} />
          </div>
        </div>
      )
    case "comparison":
      return (
        <div className="compare-wrap">
          <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
          <Text editable={editable} className="display display-sm reveal" value={slide.title} placeholder="Title" onChange={(title) => patch({ title })} />
          <div className="compare">
            <div className="col reveal">
              <Text editable={editable} className="col-kicker" value={slide.leftKicker} placeholder="Left label" onChange={(leftKicker) => patch({ leftKicker })} />
              <Text editable={editable} className="col-title" value={slide.leftTitle} placeholder="Left title" onChange={(leftTitle) => patch({ leftTitle })} />
              <Text editable={editable} className="col-body" value={slide.leftBody} placeholder="Left detail" multiline onChange={(leftBody) => patch({ leftBody })} />
            </div>
            <div className="col col-accent reveal">
              <Text editable={editable} className="col-kicker" value={slide.rightKicker} placeholder="Right label" onChange={(rightKicker) => patch({ rightKicker })} />
              <Text editable={editable} className="col-title" value={slide.rightTitle} placeholder="Right title" onChange={(rightTitle) => patch({ rightTitle })} />
              <Text editable={editable} className="col-body" value={slide.rightBody} placeholder="Right detail" multiline onChange={(rightBody) => patch({ rightBody })} />
            </div>
          </div>
        </div>
      )
    case "list":
      return (
        <div className="stack list-stack">
          <Text editable={editable} className="kicker reveal" value={slide.kicker} placeholder="Kicker" onChange={(kicker) => patch({ kicker })} />
          <Text editable={editable} className="display display-sm reveal" value={slide.title} placeholder="Title" onChange={(title) => patch({ title })} />
          <div className="list">
            {slide.items.map((item, itemIndex) => (
              <div className="list-row reveal" key={item.id}>
                <span className="list-num">{pad2(itemIndex + 1)}</span>
                <div>
                  <Text
                    editable={editable}
                    className="list-title"
                    value={item.title}
                    placeholder="Point"
                    onChange={(title) => props.onPatchItem(item.id, { title })}
                  />
                  <Text
                    editable={editable}
                    className="list-detail"
                    value={item.detail}
                    placeholder="Detail"
                    onChange={(detail) => props.onPatchItem(item.id, { detail })}
                  />
                </div>
                {editable && (
                  <button type="button" className="edit-only row-remove" onClick={() => props.onRemoveItem(item.id)} aria-label="Remove point">
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          {editable && (
            <button type="button" className="edit-only add-row" onClick={props.onAddItem}>
              Add a point
            </button>
          )}
        </div>
      )
    default: {
      const exhaustive: never = slide.layout
      return exhaustive
    }
  }
}
