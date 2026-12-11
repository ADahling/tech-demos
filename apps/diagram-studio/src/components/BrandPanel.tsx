import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  ACCENT_PRESETS,
  contrastRatio,
  ensureContrast,
  FONT_PAIRS,
  type Brand,
  type FontPairId,
} from "@/lib/tokens"

export function BrandPanel({ brand, onChange }: { brand: Brand; onChange: (brand: Brand) => void }) {
  const paper = brand.mode === "dark" ? "#2d3142" : "#f5f5f5"
  const effective = ensureContrast(brand.accent, paper, brand.mode === "dark")
  const adjusted = effective.toLowerCase() !== brand.accent.toLowerCase()

  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Accent
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {ACCENT_PRESETS.map((p) => (
          <button
            key={p.hex}
            type="button"
            title={p.name}
            aria-label={p.name}
            className="size-7 rounded-full border transition-transform hover:scale-110"
            style={{
              background: p.hex,
              borderColor: brand.accent.toLowerCase() === p.hex.toLowerCase() ? "var(--foreground)" : "transparent",
              borderWidth: 2,
            }}
            onClick={() => onChange({ ...brand, accent: p.hex })}
          />
        ))}
        <label className="relative ml-1 inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-muted-foreground/50 text-[10px] text-muted-foreground">
          <input
            type="color"
            value={brand.accent}
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => onChange({ ...brand, accent: e.target.value })}
            aria-label="Custom accent color"
          />
          +
        </label>
      </div>
      <p className="text-xs text-muted-foreground">
        {adjusted ? (
          <>
            Drawn as <span className="font-mono">{effective}</span> — nudged until it clears 4.5:1 on paper,
            like the skill does for its own tangerine.
          </>
        ) : (
          <>
            Contrast {contrastRatio(effective, paper).toFixed(2)}:1 on paper — passes the skill's contract.
          </>
        )}
      </p>

      <p className="mt-3 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Typography
      </p>
      <Select
        value={brand.fontPair}
        onValueChange={(v) => onChange({ ...brand, fontPair: v as FontPairId })}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_PAIRS.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <p className="mt-3 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
        Paper
      </p>
      <Label className="flex items-center justify-between text-sm">
        Dark skin
        <Switch
          checked={brand.mode === "dark"}
          onCheckedChange={(v) => onChange({ ...brand, mode: v ? "dark" : "light" })}
        />
      </Label>
      <Label className="flex items-center justify-between text-sm">
        Dotted paper
        <Switch checked={brand.dots} onCheckedChange={(v) => onChange({ ...brand, dots: v })} />
      </Label>
    </div>
  )
}
