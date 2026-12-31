import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { FormattedDate } from '../../../components/ui/formatted-date'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const meta = {
  title: 'Components/Data display/Formatted Date',
  component: FormattedDate,
  tags: ['beta', 'new'],
  args: { value: '2027-06-12T21:30:00+01:00', format: 'datetime', timeZone: 'Europe/Lisbon' },
  argTypes: {
    value: { control: 'text' },
    format: { control: 'inline-radio', options: ['date', 'time', 'datetime', 'relative'] },
  },
} satisfies Meta<typeof FormattedDate>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Formats: Story = {
  render: ({ value, timeZone }) => (
    <div className="flex flex-col gap-2">
      <FormattedDate value={value} timeZone={timeZone} />
      <FormattedDate value={value} timeZone={timeZone} format="time" />
      <FormattedDate value={value} timeZone={timeZone} format="datetime" locale="pt-PT" />
      <FormattedDate value={value} timeZone={timeZone} options={{ weekday: 'long', day: 'numeric', month: 'long' }} />
    </div>
  ),
}

export const Relative: Story = {
  render: function Render() {
    const [now] = useState(() => Date.now())
    return (
      <div className="flex flex-col items-start gap-2">
        {[-20_000, -5 * MINUTE - 1000, 3 * HOUR + MINUTE, -DAY, 6 * DAY, -30 * DAY].map((distance) => (
          <FormattedDate key={distance} value={now + distance} format="relative" />
        ))}
        <FormattedDate value={now - 5 * MINUTE - 1000} format="relative" locale="pt-PT" />
      </div>
    )
  },
}

export const DayAlone: Story = {
  name: 'A day alone, or no date',
  render: () => (
    <div className="flex flex-col gap-2">
      <FormattedDate value="2027-01-05" />
      <FormattedDate value={null} fallback="To be announced" />
    </div>
  ),
}
