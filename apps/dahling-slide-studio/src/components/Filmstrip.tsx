import { SlideView } from "@/components/SlideView"
import type { Theme } from "@/lib/themes"
import type { Deck } from "@/lib/types"
import { pad2, stageSize } from "@/lib/types"

const silent = {
  onPatch: () => undefined,
  onPatchItem: () => undefined,
  onAddItem: () => undefined,
  onRemoveItem: () => undefined,
  onImageFile: () => undefined,
  onClearImage: () => undefined,
}

type FilmstripProps = {
  deck: Deck
  theme: Theme
  index: number
  className?: string
  onJump: (index: number) => void
  onReorder: (from: number, to: number) => void
}

export function Filmstrip({ deck, theme, index, className, onJump, onReorder }: FilmstripProps) {
  const { w, h } = stageSize(deck.aspect)
  const thumbW = 132
  const scale = thumbW / w

  return (
    <div className={className ? `filmstrip ${className}` : "filmstrip"}>
      {deck.slides.map((slide, slideIndex) => (
        <button
          key={slide.id}
          type="button"
          className={slideIndex === index ? "thumb thumb-on" : "thumb"}
          aria-current={slideIndex === index}
          aria-label={`Slide ${slideIndex + 1}: ${slide.title || slide.quote || slide.layout}`}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData("text/plain", String(slideIndex))
            event.dataTransfer.effectAllowed = "move"
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            const from = Number(event.dataTransfer.getData("text/plain"))
            if (!Number.isNaN(from)) onReorder(from, slideIndex)
          }}
          onClick={() => onJump(slideIndex)}
        >
          <div className="thumb-scale" style={{ width: thumbW, height: Math.round(h * scale) }}>
            <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <SlideView
                slide={slide}
                theme={theme}
                accent={deck.accent}
                aspect={deck.aspect}
                index={slideIndex}
                total={deck.slides.length}
                deckName={deck.name}
                editable={false}
                still
                animateStat={false}
                direction={1}
                {...silent}
              />
            </div>
          </div>
          <span className="thumb-num">{pad2(slideIndex + 1)}</span>
        </button>
      ))}
    </div>
  )
}
