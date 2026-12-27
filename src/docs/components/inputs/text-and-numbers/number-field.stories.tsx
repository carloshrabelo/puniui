import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { NumberField, type NumberFieldProps } from '../../../../components/ui/number-field'

function Controlled(props: Partial<NumberFieldProps>) {
  const [value, setValue] = useState<number | null>(props.value === undefined ? 2 : props.value)
  return <NumberField label="Tickets" {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Inputs/Text & numbers/Number Field',
  component: NumberField,
  tags: ['beta'],
  args: { label: 'Tickets', value: 2, onChange: () => {}, min: 1, max: 10, step: 1, size: 'medium', disabled: false, error: false },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
  render: ({ min, max, step, size, disabled, error, helperText }) => (
    <Controlled min={min} max={max} step={step} size={size} disabled={disabled} error={error} helperText={helperText} />
  ),
} satisfies Meta<typeof NumberField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Decimals: Story = {
  render: () => <Controlled label="Price (€)" value={12.5} min={0} step={0.5} largeStep={5} helperText="Steps of €0.50; PageUp adds €5." />,
}

export const Empty: Story = {
  render: () => <Controlled label="Capacity" value={null} min={0} placeholder="No limit" helperText="Leave it empty for no limit." />,
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Controlled label="Small" size="small" />
      <Controlled label="Medium" />
    </div>
  ),
}
