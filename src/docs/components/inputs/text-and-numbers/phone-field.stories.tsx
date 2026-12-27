import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { PhoneField } from '../../../../components/ui/phone-field'

const meta = {
  title: 'Components/Inputs/Text & numbers/Phone Field',
  component: PhoneField,
  tags: ['beta'],
  args: { label: 'Phone', defaultCountry: 'PT', helperText: '', error: false, required: false, disabled: false, size: 'medium' },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    defaultCountry: { control: 'select', options: ['BR', 'DE', 'ES', 'FR', 'GB', 'IT', 'PT', 'US'] },
  },
} satisfies Meta<typeof PhoneField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

function WithValue() {
  const [value, setValue] = useState('+5511912345678')
  return (
    <div className="flex flex-col gap-2">
      <PhoneField label="Organizer's phone" value={value} onChange={(next) => setValue(next)} />
      <p className="m-0 text-sm text-muted-foreground">
        Value: <code data-testid="phone-value">{value || '(empty)'}</code>
      </p>
    </div>
  )
}

export const Controlled: Story = { render: () => <WithValue /> }

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <PhoneField label="Phone" required error helperText="Enter a mobile number." defaultCountry="FR" />
      <PhoneField label="Phone" size="small" defaultValue="+447400123456" helperText="We only call about your booking." />
      <PhoneField label="Phone" disabled defaultValue="+34612345678" />
    </div>
  ),
}

export const Portuguese: Story = {
  name: 'Country names in another language',
  render: () => (
    <PhoneField
      label="Telefone"
      locale="pt-PT"
      countryLabel="País"
      searchLabel="Procurar países"
      noOptionsText="Nenhum país encontrado"
      otherCountryText="Outro (internacional)"
      defaultCountry="BR"
    />
  ),
}
