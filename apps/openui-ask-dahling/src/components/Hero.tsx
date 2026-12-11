import {
  Clapperboard,
  Dog,
  FileText,
  Laptop,
  Receipt,
  Snowflake,
  type LucideIcon,
} from 'lucide-react'

import { PRESETS, type Preset } from '@/lib/presets'

const ICONS: Record<string, LucideIcon> = {
  FileText,
  Dog,
  Clapperboard,
  Laptop,
  Receipt,
  Snowflake,
}

interface HeroProps {
  onPreset: (preset: Preset) => void
}

export function Hero({ onPreset }: HeroProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 pb-8 sm:pt-16">
      <p className="oad-fade-up mb-4 font-mono text-[11px] tracking-[0.3em] text-primary uppercase" style={{ animationDelay: '0ms' }}>
        Answers that build themselves
      </p>
      <h1
        className="oad-fade-up font-serif text-[2.6rem] leading-[1.08] font-semibold tracking-tight text-balance sm:text-6xl"
        style={{ animationDelay: '60ms' }}
      >
        Ask me anything,
        <br />
        <em className="text-primary">dahling.</em>
      </h1>
      <p
        className="oad-fade-up mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base"
        style={{ animationDelay: '120ms' }}
      >
        Not a wall of text — the answer streams in as <span className="text-foreground">live, working UI</span>:
        forms that total themselves, tables that sort, checklists that remember. Built on{' '}
        <a
          href="https://github.com/thesysdev/openui"
          target="_blank"
          rel="noreferrer"
          className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
        >
          OpenUI
        </a>
        , rendered by the real OpenUI renderer.
      </p>
      <div className="mt-9 grid gap-3 sm:grid-cols-2">
        {PRESETS.map((preset, i) => {
          const Icon = ICONS[preset.icon] ?? FileText
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPreset(preset)}
              className="oad-fade-up group flex items-start gap-3.5 rounded-2xl border border-border/80 bg-card/60 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card hover:shadow-[0_8px_30px_-12px_color-mix(in_oklch,var(--primary)_55%,transparent)]"
              style={{ animationDelay: `${180 + i * 55}ms` }}
            >
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-4.5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium leading-snug">{preset.prompt}</span>
                <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{preset.blurb}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="oad-fade-up mt-6 text-center text-xs text-muted-foreground" style={{ animationDelay: '560ms' }}>
        Presets stream hand-crafted OpenUI Lang — no API key needed. Add your own key in Settings for live generation.
      </p>
    </div>
  )
}
