import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { FormLayout } from '@astryxdesign/core/FormLayout'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Selector } from '@astryxdesign/core/Selector'
import { Switch } from '@astryxdesign/core/Switch'
import { Heading, Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useToast } from '@astryxdesign/core/Toast'

const ROLES = [
  { value: 'viewer', label: 'Viewer', description: 'Read-only dashboards' },
  { value: 'editor', label: 'Editor', description: 'Edit services and runbooks' },
  { value: 'admin', label: 'Admin', description: 'Manage members and billing' },
]

export function InviteForm() {
  const showToast = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('viewer')
  const [note, setNote] = useState('')
  const [notify, setNotify] = useState(true)

  const emailStatus =
    email.length > 0 && !email.includes('@')
      ? { type: 'error' as const, message: 'Email must include @' }
      : undefined

  const submit = () => {
    // Demo only: a real app would call its invite API here.
    showToast({
      body: `Demo: ${name || 'teammate'} would be invited as ${role}`,
      uniqueID: 'invite-sent',
    })
    setName('')
    setEmail('')
    setNote('')
  }

  return (
    <Card>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={3}>Invite a teammate</Heading>
          <Text type="supporting" color="secondary">
            Every field below is an Astryx form component.
          </Text>
        </VStack>
        <FormLayout defaultOptionality="required">
          <FormLayout direction="horizontal">
            <TextInput label="Name" value={name} onChange={setName} placeholder="Ada Lovelace" />
            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="ada@example.com"
              status={emailStatus}
            />
          </FormLayout>
          <Selector
            label="Role"
            options={ROLES}
            value={role}
            onChange={value => {
              if (value !== null) {
                setRole(value)
              }
            }}
            placeholder="Choose a role"
          />
          <TextArea
            label="Welcome note"
            isOptional
            value={note}
            onChange={setNote}
            placeholder="Anything they should read first?"
            rows={3}
          />
          <Switch
            label="Email them an invite link"
            value={notify}
            onChange={setNotify}
          />
          <HStack hAlign="end" gap={2}>
            <Button
              label="Send invite"
              variant="primary"
              onClick={submit}
              isDisabled={email.length === 0 || emailStatus !== undefined}
            />
          </HStack>
        </FormLayout>
      </VStack>
    </Card>
  )
}
