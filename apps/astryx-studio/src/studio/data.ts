export type ServiceStatus = 'healthy' | 'degraded' | 'down'

export interface ServiceRow extends Record<string, unknown> {
  id: string
  name: string
  team: string
  status: ServiceStatus
  adoption: number
  updated: string
}

export const services: ServiceRow[] = [
  { id: '1', name: 'checkout-web', team: 'Payments', status: 'healthy', adoption: 96, updated: '2h ago' },
  { id: '2', name: 'ads-manager', team: 'Ads', status: 'healthy', adoption: 88, updated: '4h ago' },
  { id: '3', name: 'creator-studio', team: 'Media', status: 'degraded', adoption: 72, updated: '12m ago' },
  { id: '4', name: 'settings-hub', team: 'Platform', status: 'healthy', adoption: 91, updated: '1d ago' },
  { id: '5', name: 'insights-portal', team: 'Analytics', status: 'down', adoption: 34, updated: '3m ago' },
  { id: '6', name: 'support-inbox', team: 'Care', status: 'healthy', adoption: 83, updated: '6h ago' },
  { id: '7', name: 'billing-console', team: 'Payments', status: 'degraded', adoption: 58, updated: '45m ago' },
  { id: '8', name: 'docs-site', team: 'DevRel', status: 'healthy', adoption: 99, updated: '30m ago' },
]

export const stats = [
  { label: 'Astryx components', value: '174', detail: 'Available in @astryxdesign/core' },
  { label: 'Themes installed', value: '7', detail: 'Plus light / dark / system modes' },
  { label: 'Median adoption', value: '85%', detail: 'Across the 8 mock services' },
  { label: 'Incidents open', value: '3', detail: '1 outage, 2 degraded services' },
]
