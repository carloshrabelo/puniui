import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CalendarPicker } from '../../../components/ui/calendar-picker'
import { DateField, RangeFields } from '../../../components/ui/date-field'
import { addDays, todayIso } from '../../../lib/dates'

const meta = {
  title: 'Components/Inputs/Date Picker',
  component: CalendarPicker,
  subcomponents: { DateField, RangeFields },
  tags: ['beta'],
  args: { value: todayIso(), onSelect: () => {}, locale: 'en', weekStartsOn: 1 },
  argTypes: {
    locale: { control: 'inline-radio', options: ['en', 'pt-BR', 'pt-PT', 'es', 'fr', 'de'] },
    weekStartsOn: { control: 'inline-radio', options: [0, 1, 6] },
  },
} satisfies Meta<typeof CalendarPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Calendar: Story = {
  render: function Render(args) {
    const [day, setDay] = useState(args.value)
    return <CalendarPicker {...args} value={day} onSelect={setDay} />
  },
}

export const Localized: Story = {
  render: function Render() {
    const [day, setDay] = useState(todayIso())
    return <CalendarPicker value={day} onSelect={setDay} locale="pt-BR" previousMonthLabel="Mês anterior" nextMonthLabel="Próximo mês" />
  },
}

export const Field: Story = {
  render: function Render() {
    const [day, setDay] = useState(todayIso())
    return (
      <div className="min-h-96">
        <DateField label="Date" value={day} onChange={setDay} />
      </div>
    )
  },
}

export const Range: Story = {
  render: function Render() {
    const [from, setFrom] = useState(todayIso())
    const [to, setTo] = useState(addDays(todayIso(), 90))
    return (
      <div className="min-h-96">
        <RangeFields from={from} setFrom={setFrom} to={to} setTo={setTo} />
      </div>
    )
  },
}
