import { HStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl'
import { themes, type ThemeSlug } from '../astryx-themes'
import type { ColorMode } from '../App'

const THEME_DESCRIPTIONS: Record<ThemeSlug, string> = {
  neutral: 'Muted and minimal, Figtree type',
  butter: 'Golden surfaces, blue accents',
  chocolate: 'Warm brown and cozy beige',
  matcha: 'Earthy greens',
  stone: 'Warm stone and slate tones',
  gothic: 'Atmospheric, dark-only',
  y2k: 'Playful periwinkle pop',
}

const themeOptions = (Object.keys(themes) as ThemeSlug[]).map(slug => ({
  value: slug,
  label: slug.charAt(0).toUpperCase() + slug.slice(1),
  description: THEME_DESCRIPTIONS[slug],
}))

interface ThemeControlsProps {
  slug: ThemeSlug
  onSlugChange: (slug: ThemeSlug) => void
  mode: ColorMode
  forcedMode: 'light' | 'dark' | undefined
  onModeChange: (mode: ColorMode) => void
}

export function ThemeControls({
  slug,
  onSlugChange,
  mode,
  forcedMode,
  onModeChange,
}: ThemeControlsProps) {
  return (
    <HStack gap={3} vAlign="center" wrap="wrap">
      <Selector
        label="Theme"
        isLabelHidden
        variant="secondary"
        options={themeOptions}
        value={slug}
        onChange={value => {
          if (value !== null) {
            onSlugChange(value as ThemeSlug)
          }
        }}
      />
      <SegmentedControl
        label="Color mode"
        value={forcedMode ?? mode}
        onChange={value => onModeChange(value as ColorMode)}
        isDisabled={forcedMode !== undefined}
        disabledMessage="Gothic ships dark-only, so the color mode is fixed"
      >
        <SegmentedControlItem value="light" label="Light" />
        <SegmentedControlItem value="dark" label="Dark" />
        <SegmentedControlItem value="system" label="System" />
      </SegmentedControl>
    </HStack>
  )
}
