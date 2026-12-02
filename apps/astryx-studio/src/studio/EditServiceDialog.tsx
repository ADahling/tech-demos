import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { FormLayout } from '@astryxdesign/core/FormLayout'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useToast } from '@astryxdesign/core/Toast'
import type { ServiceRow } from './data'

const STATUS_OPTIONS = [
  { value: 'healthy', label: 'Healthy' },
  { value: 'degraded', label: 'Degraded' },
  { value: 'down', label: 'Down' },
]

interface EditServiceDialogProps {
  service: ServiceRow | null
  onClose: () => void
}

function EditServiceForm({ service, onClose }: { service: ServiceRow; onClose: () => void }) {
  const showToast = useToast()
  const [name, setName] = useState(service.name)
  const [team, setTeam] = useState(service.team)
  const [status, setStatus] = useState<string>(service.status)

  const save = () => {
    // Demo only: a real app would persist the edit here.
    showToast({ body: `Demo: changes to ${name} would be saved`, uniqueID: 'service-saved' })
    onClose()
  }

  return (
    <VStack gap={4}>
      <DialogHeader
        title="Edit service"
        subtitle="Dialog, inputs, and buttons all come from Astryx."
        onOpenChange={isOpen => {
          if (!isOpen) {
            onClose()
          }
        }}
      />
      <FormLayout>
        <TextInput label="Service name" value={name} onChange={setName} />
        <TextInput label="Owning team" value={team} onChange={setTeam} />
        <Selector
          label="Status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={value => {
            if (value !== null) {
              setStatus(value)
            }
          }}
        />
      </FormLayout>
      <HStack hAlign="end" gap={2}>
        <Button label="Cancel" variant="secondary" onClick={onClose} />
        <Button label="Save changes" variant="primary" onClick={save} />
      </HStack>
    </VStack>
  )
}

export function EditServiceDialog({ service, onClose }: EditServiceDialogProps) {
  return (
    <Dialog
      isOpen={service !== null}
      onOpenChange={isOpen => {
        if (!isOpen) {
          onClose()
        }
      }}
      purpose="form"
      width={440}
    >
      {service !== null && (
        <EditServiceForm key={service.id} service={service} onClose={onClose} />
      )}
    </Dialog>
  )
}
