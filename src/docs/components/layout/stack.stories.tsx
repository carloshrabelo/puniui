import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, IconButton } from '../../../components/ui/button'
import { InputGroup } from '../../../components/ui/input-group'
import { NumberField } from '../../../components/ui/number-field'
import { Select } from '../../../components/ui/select'
import { Stack } from '../../../components/ui/stack'
import { TextField } from '../../../components/ui/text-field'

const Item = ({ children }: { children: string }) => (
  <div className="rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold">{children}</div>
)

const meta = {
  title: 'Components/Layout/Stack',
  component: Stack,
  subcomponents: { InputGroup },
  tags: ['beta'],
  args: { direction: 'column', spacing: 2, wrap: false },
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row', 'column-reverse', 'row-reverse'] },
    spacing: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12] },
    alignItems: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'stretch', 'baseline'] },
    justifyContent: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'between', 'around', 'evenly'] },
  },
  render: (args) => (
    <Stack {...args}>
      <Item>Salsa</Item>
      <Item>Bachata</Item>
      <Item>Kizomba</Item>
    </Stack>
  ),
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Row: Story = { args: { direction: 'row', spacing: 3 } }

export const Responsive: Story = {
  name: 'Per breakpoint',
  args: { direction: { base: 'column', sm: 'row' }, spacing: { base: 2, sm: 6 } },
}

export const Divider: Story = {
  name: 'Dividers',
  render: () => (
    <Stack
      direction="row"
      spacing={3}
      alignItems="center"
      divider={<span aria-hidden="true" className="h-5 w-0.5 rounded-full bg-border" />}
    >
      <span className="text-sm font-bold">12 events</span>
      <span className="text-sm font-bold">4 venues</span>
      <span className="text-sm font-bold">3 styles</span>
    </Stack>
  ),
}

const CopyIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5">
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
)

export const InputGroups: Story = {
  name: 'Input group',
  render: function Render() {
    const [currency, setCurrency] = useState('EUR')
    const [price, setPrice] = useState<number | null>(12)
    return (
      <div className="flex max-w-md flex-col gap-4">
        <InputGroup label="Search events" fullWidth>
          <TextField label="Search" hideLabel placeholder="Venue or teacher" />
          <Button>Search</Button>
        </InputGroup>
        <InputGroup label="Price">
          <Select
            label="Currency"
            hideLabel
            value={currency}
            onChange={setCurrency}
            options={[
              { value: 'EUR', label: 'EUR' },
              { value: 'GBP', label: 'GBP' },
            ]}
          />
          <NumberField label="Price" hideLabel value={price} onChange={setPrice} />
        </InputGroup>
        <InputGroup label="Invite link" fullWidth>
          <TextField label="Invite link" hideLabel readOnly defaultValue="https://example.com/i/salsa-night" />
          <IconButton label="Copy link" icon={<CopyIcon />} variant="secondary" />
        </InputGroup>
      </div>
    )
  },
}
