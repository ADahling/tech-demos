import { useState } from 'react'
import { Layout, LayoutContent, LayoutHeader, HStack, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Grid } from '@astryxdesign/core/Grid'
import type { ThemeSlug } from '../astryx-themes'
import type { ColorMode } from '../App'
import { ThemeControls } from './ThemeControls'
import { StatCards } from './StatCards'
import { ServicesTable } from './ServicesTable'
import { InviteForm } from './InviteForm'
import { EditServiceDialog } from './EditServiceDialog'
import { AgentsPanel } from './AgentsPanel'
import type { ServiceRow } from './data'

interface StudioPageProps {
  slug: ThemeSlug
  onSlugChange: (slug: ThemeSlug) => void
  mode: ColorMode
  forcedMode: 'light' | 'dark' | undefined
  onModeChange: (mode: ColorMode) => void
}

export function StudioPage({ slug, onSlugChange, mode, forcedMode, onModeChange }: StudioPageProps) {
  const [editing, setEditing] = useState<ServiceRow | null>(null)
  const [isGuideOpen, setIsGuideOpen] = useState(true)

  return (
    <Layout
      height="fill"
      header={
        <LayoutHeader hasDivider padding={4} role="banner" label="Astryx Studio header">
          <HStack hAlign="between" vAlign="center" gap={4} wrap="wrap">
            <HStack gap={3} vAlign="center">
              <Heading level={1}>Astryx Studio</Heading>
              <Badge variant="purple" label="theme playground" />
            </HStack>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <ThemeControls
                slug={slug}
                onSlugChange={onSlugChange}
                mode={mode}
                forcedMode={forcedMode}
                onModeChange={onModeChange}
              />
              <Button
                label={isGuideOpen ? 'Hide AGENTS.md' : 'Show AGENTS.md'}
                variant="secondary"
                size="md"
                onClick={() => setIsGuideOpen(open => !open)}
              />
            </HStack>
          </HStack>
        </LayoutHeader>
      }
      end={isGuideOpen && <AgentsPanel />}
      content={
        <LayoutContent role="main" padding={6}>
          <VStack gap={6}>
            <VStack gap={1}>
              <Heading level={2}>Design-system rollout</Heading>
              <Text type="body" color="secondary">
                A mock internal tool built only from Astryx components. Switch the theme or color
                mode above — every component below re-themes live.
              </Text>
            </VStack>

            <StatCards />

            <Grid columns={{ minWidth: 420, max: 2, repeat: 'fit' }} gap={4}>
              <ServicesTable onEdit={setEditing} />
              <InviteForm />
            </Grid>

            <EditServiceDialog service={editing} onClose={() => setEditing(null)} />
          </VStack>
        </LayoutContent>
      }
    />
  )
}
