import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { IsoTime } from '../../../../lib/dates'
import { TimeField, type TimeFieldProps } from '../../../../components/ui/time-field'

function Controlled({ value: initial = '21:30', ...props }: Partial<TimeFieldProps>) {
  const [value, setValue] = useState<IsoTime | null>(initial)
  return (
    <div className="flex flex-col gap-2">
      <TimeField label="Doors open" {...props} value={value} onChange={setValue} />
      <p className="m-0 text-xs text-muted-foreground">
        Value: <code>{value ?? 'null'}</code>
      </p>
    </div>
  )
}

const meta = {
  title: 'Components/Inputs/Pickers/Time Picker',
  component: TimeField,
  tags: ['beta'],
  args: {
    label: 'Doors open',
    value: '21:30',
    onChange: () => {},
    hour12: false,
    seconds: false,
    minuteStep: 1,
    min: undefined,
    max: undefined,
    size: 'medium',
    disabled: false,
    error: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
  render: ({ onChange: _, ...args }) => <Controlled key={`${args.hour12}${args.seconds}`} {...args} />,
} satisfies Meta<typeof TimeField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const TwelveHour: Story = {
  name: '12-hour clock',
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Controlled label="Doors open" hour12 value="21:30" />
      <Controlled label="Doors open" locale="pt-PT" value="21:30" />
    </div>
  ),
}

export const Steps: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Controlled label="Class starts" minuteStep={15} value="19:00" />
      <Controlled label="Track length" seconds secondStep={5} value="00:03:45" />
    </div>
  ),
}

export const MinAndMax: Story = {
  name: 'Minimum and maximum',
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Controlled
        label="Class starts"
        min="18:00"
        max="22:00"
        minuteStep={15}
        value="19:00"
        helperText="Evening classes, 18:00 to 22:00."
      />
      <Controlled label="Party ends" min="22:00" max="04:00" minuteStep={30} value="02:00" helperText="Late night, 22:00 to 04:00." />
      <Controlled label="Doors open" min="20:00" max="23:00" value="23:30" />
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Controlled label="Empty" value={null} helperText="Type it or pick it." />
      <Controlled label="Ends" value="02:00" error helperText="Must be after the start." />
      <Controlled label="Disabled" value="21:30" disabled />
    </div>
  ),
}
