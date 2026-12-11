import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"

interface ControlPanelProps {
  tintHue: number
  onTintHue: (value: number) => void
  hideRadius: number
  onHideRadius: (value: number) => void
  onReset: () => void
}

export function ControlPanel({
  tintHue,
  onTintHue,
  hideRadius,
  onHideRadius,
  onReset,
}: ControlPanelProps) {
  return (
    <Card className="absolute bottom-3 right-3 w-60 border-white/10 bg-neutral-900/70 py-3 text-neutral-100 shadow-xl backdrop-blur-md sm:bottom-4 sm:right-4">
      <CardContent className="flex flex-col gap-4 px-4">
        <label className="flex flex-col gap-2 text-xs text-white/75">
          <span className="flex justify-between">
            Color tint
            <span
              className="h-3.5 w-3.5 rounded-full border border-white/20"
              style={{
                background:
                  tintHue <= 0
                    ? "transparent"
                    : `hsl(${Math.round(tintHue)} 85% 72%)`,
              }}
            />
          </span>
          <Slider
            min={0}
            max={360}
            step={1}
            value={[tintHue]}
            onValueChange={(value) =>
              onTintHue(Array.isArray(value) ? value[0] : value)
            }
            aria-label="Color tint hue"
          />
        </label>
        <label className="flex flex-col gap-2 text-xs text-white/75">
          <span className="flex justify-between">
            Hide region
            <span className="tabular-nums text-white/50">
              {Math.round(hideRadius * 100)}%
            </span>
          </span>
          <Slider
            min={0}
            max={0.9}
            step={0.01}
            value={[hideRadius]}
            onValueChange={(value) =>
              onHideRadius(Array.isArray(value) ? value[0] : value)
            }
            aria-label="Hide region radius"
          />
        </label>
        <Button
          size="sm"
          variant="secondary"
          className="h-8 w-full bg-white/10 text-xs text-white/85 hover:bg-white/20"
          onClick={onReset}
        >
          <RotateCcw className="mr-1.5 size-3.5" /> Reset view & edits
        </Button>
      </CardContent>
    </Card>
  )
}
