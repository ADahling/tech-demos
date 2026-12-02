import { LayoutPanel, VStack } from '@astryxdesign/core/Layout'
import { Badge } from '@astryxdesign/core/Badge'
import { Code } from '@astryxdesign/core/Code'
import { Divider } from '@astryxdesign/core/Divider'
import { Markdown } from '@astryxdesign/core/Markdown'
import { Heading, Text } from '@astryxdesign/core/Text'
import agentsMd from '../../AGENTS.md?raw'

export function AgentsPanel() {
  return (
    <LayoutPanel
      hasDivider
      width={420}
      padding={5}
      role="complementary"
      label="Generated AGENTS.md"
    >
      <VStack gap={3}>
        <VStack gap={1}>
          <Heading level={2}>AGENTS.md</Heading>
          <Text type="supporting" color="secondary">
            Generated verbatim by <Code>bunx astryx init</Code> in this app and committed as-is.
            It teaches coding agents to build with Astryx instead of guessing.
          </Text>
          <Badge variant="teal" label="astryx init output" />
        </VStack>
        <Divider />
        <Markdown headingLevelStart={3} density="compact" contentWidth="100%">
          {agentsMd}
        </Markdown>
      </VStack>
    </LayoutPanel>
  )
}
