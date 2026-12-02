import { Card } from '@astryxdesign/core/Card'
import { Grid } from '@astryxdesign/core/Grid'
import { VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import { stats } from './data'

export function StatCards() {
  return (
    <Grid columns={{ minWidth: 220, max: 4, repeat: 'fit' }} gap={4}>
      {stats.map(stat => (
        <Card key={stat.label}>
          <VStack gap={2}>
            <Heading level={4} accessibilityLevel={3}>
              {stat.label}
            </Heading>
            <Heading level={2} accessibilityLevel={4}>
              {stat.value}
            </Heading>
            <Text type="supporting" color="secondary">
              {stat.detail}
            </Text>
          </VStack>
        </Card>
      ))}
    </Grid>
  )
}
