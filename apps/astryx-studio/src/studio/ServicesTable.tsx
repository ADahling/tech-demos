import { Card } from '@astryxdesign/core/Card'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Table, pixel, proportional } from '@astryxdesign/core/Table'
import type { TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import { services, type ServiceRow, type ServiceStatus } from './data'

function StatusCell({ status }: { status: ServiceStatus }) {
  // Healthy is the common state, so it stays plain text; only the states
  // that need attention get a loud badge (per Astryx Badge guidance).
  if (status === 'healthy') {
    return (
      <HStack gap={2} vAlign="center">
        <StatusDot variant="success" label="Healthy" />
        <Text type="supporting" color="secondary">
          Healthy
        </Text>
      </HStack>
    )
  }
  if (status === 'degraded') {
    return <Badge variant="warning" label="Degraded" />
  }
  return <Badge variant="error" label="Down" />
}

export function ServicesTable({ onEdit }: { onEdit: (row: ServiceRow) => void }) {
  const columns: TableColumn<ServiceRow>[] = [
    {
      key: 'name',
      header: 'Service',
      width: proportional(1, { minWidth: 150 }),
      renderCell: row => (
        <Button label={row.name} variant="ghost" size="sm" onClick={() => onEdit(row)} />
      ),
    },
    { key: 'team', header: 'Team', width: pixel(100) },
    {
      key: 'status',
      header: 'Status',
      width: pixel(110),
      renderCell: row => <StatusCell status={row.status} />,
    },
    {
      key: 'adoption',
      header: 'Adoption',
      width: proportional(1, { minWidth: 120 }),
      renderCell: row => (
        <VStack gap={1}>
          <ProgressBar
            value={row.adoption}
            max={100}
            label={`${row.name} Astryx adoption`}
            isLabelHidden
          />
          <Text type="supporting" color="secondary">
            {row.adoption}%
          </Text>
        </VStack>
      ),
    },
    { key: 'updated', header: 'Updated', width: pixel(90) },
  ]

  return (
    <Card>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={3}>Service adoption</Heading>
          <Text type="supporting" color="secondary">
            Click a service name to open the edit dialog.
          </Text>
        </VStack>
        <Table<ServiceRow>
          data={services}
          columns={columns}
          idKey="id"
          density="compact"
          dividers="rows"
          hasHover
        />
      </VStack>
    </Card>
  )
}
