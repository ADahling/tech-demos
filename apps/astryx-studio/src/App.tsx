import { useState } from 'react'
import { Theme } from '@astryxdesign/core/theme'
import {
  themes,
  themeModes,
  defaultThemeSlug,
  type ThemeSlug,
} from './astryx-themes'
import { StudioPage } from './studio/StudioPage'

export type ColorMode = 'light' | 'dark' | 'system'

export default function App() {
  const [slug, setSlug] = useState<ThemeSlug>(defaultThemeSlug)
  const [mode, setMode] = useState<ColorMode>('light')
  // Gothic is dark-only: the generated themeModes map forces its mode.
  const forcedMode = themeModes[slug]

  return (
    <Theme theme={themes[slug]} mode={forcedMode ?? mode}>
      <StudioPage
        slug={slug}
        onSlugChange={setSlug}
        mode={mode}
        forcedMode={forcedMode}
        onModeChange={setMode}
      />
    </Theme>
  )
}
