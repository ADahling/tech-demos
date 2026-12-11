import { Button } from "@/components/ui/button"
import { ACCENT_SWATCHES, THEMES } from "@/lib/themes"
import { TEMPLATES } from "@/lib/templates"
import { ASPECTS, LAYOUTS, LAYOUT_META, type Aspect, type Deck, type Layout } from "@/lib/types"

type TunePanelProps = {
  deck: Deck
  onClose: () => void
  onLayout: (layout: Layout) => void
  onTheme: (themeId: string, accent: string) => void
  onAccent: (accent: string) => void
  onAspect: (aspect: Aspect) => void
  onImage: (file: File) => void
  onDuplicate: () => void
  onDelete: () => void
  onMove: (dir: -1 | 1) => void
  onTemplate: (id: string) => void
  layout: Layout
}

export function TunePanel(props: TunePanelProps) {
  const { deck } = props
  return (
    <aside className="tune">
      <div className="flex items-center justify-between gap-2">
        <h2>Tune</h2>
        <Button variant="ghost" size="sm" onClick={props.onClose}>
          Close
        </Button>
      </div>

      <section>
        <div className="tune-label">Layout</div>
        <div className="layout-grid">
          {LAYOUTS.map((layout) => (
            <button
              key={layout}
              type="button"
              className="choice"
              data-on={layout === props.layout}
              onClick={() => props.onLayout(layout)}
            >
              {LAYOUT_META[layout].label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="tune-label">Look</div>
        <div className="theme-grid">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className="theme-card"
              data-on={theme.id === deck.themeId}
              onClick={() => props.onTheme(theme.id, theme.accent)}
            >
              <span className="theme-stripes" aria-hidden>
                <i style={{ background: theme.bg }} />
                <i style={{ background: theme.accent }} />
                <i style={{ background: theme.ink }} />
              </span>
              <strong>{theme.name}</strong>
              <em>{theme.vibe}</em>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="tune-label">Accent</div>
        <div className="swatches">
          {ACCENT_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className="swatch"
              style={{ background: swatch }}
              aria-label={swatch}
              onClick={() => props.onAccent(swatch)}
            />
          ))}
          <input
            aria-label="Custom accent"
            type="color"
            value={deck.accent}
            onChange={(event) => props.onAccent(event.target.value)}
          />
        </div>
      </section>

      <section>
        <div className="tune-label">Frame</div>
        <div className="aspect-row">
          {ASPECTS.map((aspect) => (
            <button
              key={aspect}
              type="button"
              className="choice"
              data-on={aspect === deck.aspect}
              onClick={() => props.onAspect(aspect)}
            >
              {aspect === "16:9" ? "Deck 16:9" : aspect === "1:1" ? "Square 1:1" : "Portrait 4:5"}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="tune-label">Photo · stays on this device</div>
        <label className="choice">
          Drop or choose a photo
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) props.onImage(file)
              event.target.value = ""
            }}
          />
        </label>
      </section>

      <section>
        <div className="tune-label">This slide</div>
        <div className="row-actions">
          <Button variant="outline" size="sm" onClick={() => props.onMove(-1)}>
            Move up
          </Button>
          <Button variant="outline" size="sm" onClick={() => props.onMove(1)}>
            Move down
          </Button>
          <Button variant="outline" size="sm" onClick={props.onDuplicate}>
            Duplicate
          </Button>
          <Button variant="destructive" size="sm" onClick={props.onDelete} disabled={deck.slides.length <= 1}>
            Delete
          </Button>
        </div>
      </section>

      <section>
        <div className="tune-label">Start from</div>
        <div className="row-actions">
          {TEMPLATES.map((template) => (
            <button key={template.id} type="button" className="choice" onClick={() => props.onTemplate(template.id)}>
              {template.name}
            </button>
          ))}
        </div>
        <p className="status-note" style={{ marginTop: "0.45rem" }}>
          Switching replaces the deck saved in this browser.
        </p>
      </section>
    </aside>
  )
}
