import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CalendarPicker } from '../../../components/ui/calendar-picker'
import { DateField, DateTimeField, PeriodField, PeriodPicker, RangeFields } from '../../../components/ui/date-field'
import { addDays, type Period, todayIso } from '../../../lib/dates'

const meta = {
  title: 'Components/Inputs/Date Picker',
  component: CalendarPicker,
  subcomponents: { DateField, RangeFields, PeriodField, PeriodPicker, DateTimeField },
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

export const FieldStates: Story = {
  name: 'Field states',
  render: function Render() {
    const [day, setDay] = useState(todayIso())
    return (
      <div className="flex flex-wrap items-start gap-4">
        <DateField label="Date" value={day} onChange={setDay} helperText="When the event starts." className="w-auto min-w-48" />
        <DateField
          label="Date"
          value={day}
          onChange={setDay}
          error
          helperText="The venue is closed that day."
          className="w-auto min-w-48"
        />
        <DateField label="Date" value={day} onChange={setDay} disabled className="w-auto min-w-48" />
      </div>
    )
  },
}

export const Periods: Story = {
  render: function Render() {
    const [values, setValues] = useState<Record<Period, string>>({
      week: todayIso(),
      month: todayIso(),
      quarter: todayIso(),
      year: todayIso(),
    })
    return (
      <div className="flex min-h-96 flex-wrap items-start gap-4">
        {(['week', 'month', 'quarter', 'year'] as const).map((period) => (
          <PeriodField
            key={period}
            period={period}
            label={period[0].toUpperCase() + period.slice(1)}
            value={values[period]}
            onChange={(start) => setValues((current) => ({ ...current, [period]: start }))}
            className="w-auto min-w-48"
          />
        ))}
      </div>
    )
  },
}

export const PeriodGrid: Story = {
  name: 'Period picker',
  render: function Render() {
    const [month, setMonth] = useState(todayIso())
    const [week, setWeek] = useState(todayIso())
    return (
      <div className="flex flex-wrap items-start gap-8">
        <PeriodPicker period="month" value={month} onSelect={setMonth} className="w-72" />
        <PeriodPicker period="week" value={week} onSelect={setWeek} className="w-72" />
      </div>
    )
  },
}

export const DateAndTime: Story = {
  name: 'Date and time',
  render: function Render() {
    const [value, setValue] = useState(`${todayIso()}T21:00`)
    return (
      <div className="flex min-h-96 flex-col gap-2">
        <DateTimeField label="Starts" value={value} onChange={setValue} minuteStep={15} />
        <p className="m-0 text-xs text-muted-foreground">
          Value: <code>{value}</code>
        </p>
      </div>
    )
  },
}
