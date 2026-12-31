import type { Meta, StoryObj } from '@storybook/react-vite'
import { type FormEvent, type ReactNode, useState } from 'react'
import { Button } from '../../../../components/ui/button'
import {
  Calendar,
  CalendarPicker,
  DateField,
  DatePicker,
  DateRangePicker,
  DateTimeField,
  lastDays,
  PeriodField,
  PeriodPicker,
  RangeFields,
} from '../../../../components/ui/date'
import { addDays, type IsoDate, type Period, todayIso } from '../../../../lib/dates'

const today = todayIso()

const meta = {
  title: 'Components/Inputs/Pickers/Date Picker',
  component: DatePicker,
  subcomponents: { Calendar, CalendarPicker, DateRangePicker, DateField, RangeFields, PeriodField, PeriodPicker, DateTimeField },
  tags: ['beta'],
  args: { label: 'Date', locale: 'en-US', selectionMode: 'single', trigger: 'input', size: 'medium', monthsCount: 1 },
  argTypes: {
    locale: { control: 'inline-radio', options: ['en-US', 'en-GB', 'pt-BR', 'pt-PT', 'de-DE', 'fr-FR'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple', 'range'] },
    trigger: { control: 'inline-radio', options: ['input', 'button'] },
    placement: { control: 'inline-radio', options: ['start', 'center', 'end', 'auto'] },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    firstWeekday: { control: 'inline-radio', options: [0, 1, 6] },
  },
  decorators: [(Story) => <div className="min-h-[26rem]">{Story()}</div>],
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

/** Shows the value a form would receive, under the picker. */
function WithValue({ children }: { children: (onChange: (value: string) => void) => ReactNode }) {
  const [value, setValue] = useState('')
  return (
    <div className="flex flex-col gap-2">
      {children(setValue)}
      <p className="m-0 text-xs text-muted-foreground">
        Value: <code>{value === '' ? '""' : value}</code>
      </p>
    </div>
  )
}

export const Overview: Story = {
  render: (args) => <WithValue>{(onChange) => <DatePicker {...args} onChange={onChange} />}</WithValue>,
}

export const Range: Story = {
  args: { label: 'Stay', selectionMode: 'range', trigger: 'button', monthsCount: 2, placeholder: 'Check-in – check-out' },
  render: (args) => <WithValue>{(onChange) => <DatePicker {...args} onChange={onChange} />}</WithValue>,
}

export const TwoFields: Story = {
  name: 'Range in two fields',
  render: () => {
    const [period, setPeriod] = useState<IsoDate[]>([today, addDays(today, 6)])
    return (
      <div className="flex w-full flex-col gap-2">
        <DateRangePicker
          label="Stay"
          startLabel="Check-in"
          endLabel="Check-out"
          locale="en-US"
          value={period}
          onChange={setPeriod}
          disablePast
          today={today}
          presets={[
            { label: 'This week', value: () => [today, addDays(today, 6)] },
            { label: 'Next 30 days', value: () => [today, addDays(today, 30)] },
          ]}
        />
        <p className="m-0 text-sm text-muted-foreground">Value: {period.length ? period.join(' → ') : '(none)'}</p>
      </div>
    )
  },
}

export const Multiple: Story = {
  args: { label: 'Class days', selectionMode: 'multiple', trigger: 'button', placeholder: 'Pick the days', actions: ['clear'] },
  render: (args) => <WithValue>{(onChange) => <DatePicker {...args} onChange={onChange} />}</WithValue>,
}

export const MultipleMonths: Story = {
  name: 'Multiple months',
  args: { label: 'Festival dates', selectionMode: 'range', monthsCount: 2 },
  render: (args) => <DatePicker {...args} />,
}

export const Presets: Story = {
  args: { label: 'Report period', selectionMode: 'range', trigger: 'button', placeholder: 'Choose a period' },
  render: (args) => (
    <WithValue>
      {(onChange) => (
        <DatePicker
          {...args}
          onChange={onChange}
          presets={[
            { label: 'Today', value: () => [today, today] },
            lastDays(7, 'Last 7 days', today),
            lastDays(30, 'Last 30 days', today),
          ]}
          actions={['today', 'clear']}
        />
      )}
    </WithValue>
  ),
}

export const CalendarButton: Story = {
  name: 'Input with calendar button',
  args: { label: 'Event date', helperText: 'Type it, or pick it from the calendar.' },
  render: (args) => <DatePicker {...args} />,
}

export const OpenOnFocus: Story = {
  name: 'Open on focus',
  args: { label: 'Event date', showOnFocus: true },
  render: (args) => <DatePicker {...args} />,
}

export const DateOfBirth: Story = {
  name: 'Date of birth',
  args: {
    label: 'Date of birth',
    disableFuture: true,
    defaultValue: '1990-06-15',
    helperText: 'The month and year button above the days jumps to other years.',
  },
  render: (args) => <DatePicker {...args} />,
}

export const ButtonTrigger: Story = {
  name: 'Button trigger',
  args: {
    label: 'Date',
    trigger: 'button',
    placeholder: 'Choose a date',
    dateFormat: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  },
  render: (args) => <DatePicker {...args} />,
}

export const Inline: Story = {
  args: { label: 'Available days', inline: true, selectionMode: 'multiple', defaultValue: [addDays(today, 2), addDays(today, 5)] },
  render: (args) => <WithValue>{(onChange) => <DatePicker {...args} onChange={onChange} />}</WithValue>,
}

export const Sizing: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <DatePicker label="Small" size="small" />
      <DatePicker label="Medium" />
      <DatePicker label="Small button" size="small" trigger="button" placeholder="Choose a date" />
    </div>
  ),
}

export const MinMax: Story = {
  name: 'Min and max',
  args: {
    label: 'Weekday class',
    min: today,
    max: addDays(today, 60),
    disableWeekdays: [0, 6],
    helperText: 'The next 60 days, Monday to Friday.',
  },
  render: (args) => <DatePicker {...args} />,
}

/** Two events every Friday, one every Sunday. */
const eventsOn = (day: IsoDate) => {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay()
  return weekday === 5 ? '2 events' : weekday === 0 ? '1 event' : undefined
}

export const MarkedDays: Story = {
  name: 'Marked days',
  render: () => <DatePicker inline label="Day" locale="en-US" defaultValue={today} getDayMark={eventsOn} />,
}

export const FirstWeekday: Story = {
  name: 'First day of the week',
  render: () => (
    <div className="flex flex-wrap gap-4">
      <DatePicker label="Sunday first (en-US)" locale="en-US" trigger="button" placeholder="Choose" />
      <DatePicker label="Monday first (pt-PT)" locale="pt-PT" trigger="button" placeholder="Escolher" />
      <DatePicker label="Saturday first" firstWeekday={6} trigger="button" placeholder="Choose" />
    </div>
  ),
}

export const Placement: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(['start', 'center', 'end'] as const).map((placement) => (
        <DatePicker
          key={placement}
          label={`Placement ${placement}`}
          placement={placement}
          trigger="button"
          placeholder="Choose a date"
          fullWidth
        />
      ))}
    </div>
  ),
}

export const Formatting: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <DatePicker label="Long" trigger="button" defaultValue={today} dateFormat={{ dateStyle: 'full' }} />
      <DatePicker
        label="Function"
        trigger="button"
        defaultValue={today}
        dateFormat={(day) => `Day ${Number(day.slice(8))} of month ${Number(day.slice(5, 7))}`}
      />
      <DatePicker
        label="German"
        locale="de-DE"
        trigger="button"
        defaultValue={today}
        dateFormat={{ day: 'numeric', month: 'long', year: 'numeric' }}
      />
    </div>
  ),
}

export const DarkMode: Story = {
  name: 'Dark mode',
  render: () => (
    <div className="dark rounded-2xl bg-background p-4 text-foreground">
      <DatePicker label="Date" inline defaultValue={today} />
    </div>
  ),
}

export const FormSubmission: Story = {
  name: 'Form submission',
  render: function Render() {
    const [sent, setSent] = useState('')
    const submit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
    }
    return (
      <form onSubmit={submit} className="flex flex-col items-start gap-4">
        <DatePicker label="Date" name="date" defaultValue={today} />
        <DatePicker label="Stay" name="stay" selectionMode="range" trigger="button" placeholder="Choose the nights" />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Send</Button>
          <Button type="reset" variant="secondary">
            Reset
          </Button>
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          FormData: <code>{sent || '—'}</code>
        </p>
      </form>
    )
  },
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <DatePicker label="With help" helperText="When the event starts." />
      <DatePicker label="With an error" error helperText="The venue is closed that day." defaultValue={today} />
      <DatePicker label="Disabled" disabled defaultValue={today} />
      <DatePicker label="Required" required />
    </div>
  ),
}

export const CalendarOnly: Story = {
  name: 'Calendar',
  render: function Render() {
    const [days, setDays] = useState<IsoDate[]>([today])
    return <Calendar selected={days} onSelect={setDays} locale="en-US" className="max-w-sm" />
  },
}

export const Field: Story = {
  name: 'DateField',
  render: function Render() {
    const [day, setDay] = useState(today)
    return <DateField label="Date" value={day} onChange={setDay} />
  },
}

export const RangePair: Story = {
  name: 'RangeFields',
  render: function Render() {
    const [from, setFrom] = useState(today)
    const [to, setTo] = useState(addDays(today, 90))
    return <RangeFields from={from} setFrom={setFrom} to={to} setTo={setTo} />
  },
}

export const Periods: Story = {
  render: function Render() {
    const [values, setValues] = useState<Record<Period, string>>({ week: today, month: today, quarter: today, year: today })
    return (
      <div className="flex flex-wrap items-start gap-4">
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
    const [month, setMonth] = useState(today)
    const [week, setWeek] = useState(today)
    return (
      <div className="flex flex-wrap items-start gap-8">
        <PeriodPicker period="month" value={month} onSelect={setMonth} className="w-72 max-w-full" />
        <PeriodPicker period="week" value={week} onSelect={setWeek} className="w-72 max-w-full" />
      </div>
    )
  },
}

export const DateAndTime: Story = {
  name: 'Date and time',
  render: function Render() {
    const [value, setValue] = useState(`${today}T21:00`)
    return (
      <div className="flex flex-col gap-2">
        <DateTimeField label="Starts" value={value} onChange={setValue} minuteStep={15} />
        <p className="m-0 text-xs text-muted-foreground">
          Value: <code>{value}</code>
        </p>
      </div>
    )
  },
}
