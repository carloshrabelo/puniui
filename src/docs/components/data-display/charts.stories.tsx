import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Card, CardHeader } from '../../../components/ui/card'
import { AreaChart, BarChart, DonutChart, LineChart, Sparkline } from '../../../components/ui/chart'
import { Statistic } from '../../../components/ui/statistic'
import { Switch } from '../../../components/ui/switch'

const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12']

const bookings = weeks.map((week, i) => ({
  week,
  salsa: [42, 48, 45, 53, 58, 61, 57, 66, 72, 70, 78, 84][i],
  bachata: [30, 32, 38, 36, 41, 44, 49, 47, 52, 58, 57, 63][i],
  kizomba: [18, 21, 19, 24, 22, 27, 29, 26, 31, 30, 34, 33][i],
}))

const styles = [
  { key: 'salsa', label: 'Salsa' },
  { key: 'bachata', label: 'Bachata' },
  { key: 'kizomba', label: 'Kizomba' },
]

const days = [
  { day: 'Mon', beginners: 14, improvers: 9, advanced: 4 },
  { day: 'Tue', beginners: 22, improvers: 15, advanced: 8 },
  { day: 'Wed', beginners: 18, improvers: 17, advanced: 11 },
  { day: 'Thu', beginners: 25, improvers: 19, advanced: 9 },
  { day: 'Fri', beginners: 31, improvers: 12, advanced: 6 },
  { day: 'Sat', beginners: 12, improvers: 8, advanced: 14 },
]

const levels = [
  { key: 'beginners', label: 'Beginners' },
  { key: 'improvers', label: 'Improvers' },
  { key: 'advanced', label: 'Advanced' },
]

const venues = [
  { venue: 'Miradouro de Santa Catarina', guests: 186 },
  { venue: 'Casa Independente', guests: 142 },
  { venue: 'LX Factory', guests: 121 },
  { venue: 'Ribeira das Naus', guests: 98 },
  { venue: 'Damas', guests: 64 },
]

const euros = (value: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)

const meta = {
  title: 'Components/Data display/Charts',
  component: LineChart,
  subcomponents: { AreaChart, BarChart, DonutChart, Sparkline },
  tags: ['beta'],
  args: {
    label: 'Bookings per week',
    description: 'Salsa bookings doubled in twelve weeks; bachata and kizomba grew more slowly.',
    data: bookings,
    xKey: 'week',
    series: styles,
    pattern: false,
    loading: false,
  },
  argTypes: {
    data: { control: false },
    series: { control: false },
    referenceLines: { control: false },
    formatValue: { control: false },
    formatX: { control: false },
  },
  decorators: [
    (Story) => (
      <Card className="max-w-3xl">
        <Story />
      </Card>
    ),
  ],
} satisfies Meta<typeof LineChart>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Sparklines: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
      {[
        { title: 'Bookings', value: 1284, values: [40, 44, 43, 50, 49, 57, 61, 60, 68, 72], color: 'chart-1' as const, trend: 'up' },
        { title: 'Revenue', value: euros(18420), values: [22, 25, 24, 23, 27, 29, 28, 33, 31, 36], color: 'chart-2' as const, trend: 'up' },
        { title: 'Cancellations', value: 37, values: [12, 10, 11, 9, 9, 8, 9, 7, 6, 6], color: 'success' as const, trend: 'down' },
      ].map((stat) => (
        <Card key={stat.title} className="flex flex-col gap-3">
          <Statistic title={stat.title} value={stat.value} valueClassName="text-2xl" />
          <Sparkline
            values={stat.values}
            variant="area"
            color={stat.color}
            showLastPoint
            label={`${stat.title}, ${stat.trend} over 10 weeks`}
            className="h-10 w-full"
          />
        </Card>
      ))}
    </div>
  ),
}

export const Lines: Story = {
  args: { referenceLines: [{ value: 60, label: 'Goal' }] },
}

export const Area: Story = {
  render: (args) => (
    <AreaChart
      {...args}
      label="Revenue per week"
      description="Revenue grew from €2,100 to €4,300 a week."
      series={[{ key: 'revenue', label: 'Revenue' }]}
      data={bookings.map((b) => ({ week: b.week, revenue: (b.salsa + b.bachata + b.kizomba) * 24 }))}
      formatValue={euros}
    />
  ),
}

export const Bars: Story = {
  render: (args) => (
    <BarChart
      label="Students per day"
      description="Friday has the most beginners; Saturday is the advanced students' day."
      data={days}
      xKey="day"
      series={levels}
      pattern={args.pattern}
      loading={args.loading}
    />
  ),
}

export const Stacked: Story = {
  render: (args) => (
    <BarChart
      label="Students per day, by level"
      data={days}
      xKey="day"
      series={levels}
      stacked
      pattern={args.pattern}
      loading={args.loading}
    />
  ),
}

export const Horizontal: Story = {
  render: (args) => (
    <BarChart
      label="Guests per venue last month"
      data={venues}
      xKey="venue"
      series={[{ key: 'guests', label: 'Guests' }]}
      orientation="horizontal"
      showValues
      pattern={args.pattern}
      loading={args.loading}
    />
  ),
}

export const Donut: Story = {
  render: (args) => (
    <DonutChart
      label="Bookings by style"
      data={[
        { label: 'Salsa', value: 812 },
        { label: 'Bachata', value: 545 },
        { label: 'Kizomba', value: 314 },
        { label: 'Zouk', value: 126 },
        { label: 'Forró', value: 74 },
        { label: 'Tango', value: 41 },
      ]}
      totalText="bookings"
      pattern={args.pattern}
      loading={args.loading}
    />
  ),
}

export const Texture: Story = {
  render: () => {
    const [pattern, setPattern] = useState(true)
    return (
      <div className="flex flex-col gap-4">
        <Switch checked={pattern} onChange={setPattern} label="Patterns" />
        <div className="grid gap-6 md:grid-cols-2">
          <BarChart label="Students per day, by level" data={days} xKey="day" series={levels} stacked pattern={pattern} height={200} />
          <LineChart label="Bookings per week" data={bookings} xKey="week" series={styles} pattern={pattern} height={200} />
        </div>
      </div>
    )
  },
}

export const Loading: Story = {
  decorators: [(Story) => <Story />],
  render: () => {
    // `first`: no data yet (shaped skeletons); `refresh`: data on screen, being fetched again (dimmed, with a badge).
    const [state, setState] = useState<'idle' | 'first' | 'refresh'>('first')
    const [round, setRound] = useState(0)
    useEffect(() => {
      if (state === 'idle') return
      const timer = setTimeout(() => setState('idle'), 1800)
      return () => clearTimeout(timer)
    }, [state, round])
    const run = (next: 'first' | 'refresh') => {
      setState(next)
      setRound((r) => r + 1)
    }
    const loading = state !== 'idle'
    const hasData = state !== 'first'
    return (
      <div className="flex max-w-4xl flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="small" onClick={() => run('first')}>
            Replay first load
          </Button>
          <Button variant="secondary" size="small" onClick={() => run('refresh')}>
            Refresh data
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <CardHeader title="Bookings" subheader="Line chart" />
            <LineChart
              label="Bookings per week"
              data={hasData ? bookings : []}
              xKey="week"
              series={styles}
              loading={loading}
              height={200}
            />
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader title="Students" subheader="Bar chart" />
            <BarChart label="Students per day" data={hasData ? days : []} xKey="day" series={levels} loading={loading} height={200} />
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader title="Styles" subheader="Donut chart" />
            <DonutChart
              label="Bookings by style"
              data={
                hasData
                  ? [
                      { label: 'Salsa', value: 812 },
                      { label: 'Bachata', value: 545 },
                      { label: 'Kizomba', value: 314 },
                      { label: 'Zouk', value: 126 },
                    ]
                  : []
              }
              totalText="bookings"
              loading={loading}
              size={180}
            />
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader title="Revenue" subheader="Sparkline in a stat card" />
            <Statistic title="This month" value={hasData ? euros(18420) : ''} loading={!hasData} valueClassName="text-2xl" />
            <Sparkline
              values={hasData ? [22, 25, 24, 23, 27, 29, 28, 33, 31, 36] : []}
              variant="area"
              loading={!hasData}
              className="h-12 w-full"
            />
          </Card>
        </div>
      </div>
    )
  },
}

export const States: Story = {
  render: () => <LineChart label="Bookings per week" data={[]} xKey="week" series={styles} emptyText="No bookings in this period" />,
}

export const InACard: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <Card className="flex max-w-3xl flex-col gap-4">
      <CardHeader title="Bookings" subheader="Last 12 weeks, by style" />
      <LineChart label="Bookings per week, by style" data={bookings} xKey="week" series={styles} height={220} />
    </Card>
  ),
}

export const Palette: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <ol className="flex flex-wrap gap-3">
      {(['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const).map((token, i) => (
        <li key={token} className="flex items-center gap-2 rounded-xl border-2 border-border bg-card px-3 py-2 text-sm">
          <span className={`size-5 rounded-md ${['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5'][i]}`} aria-hidden />
          <code>--{token}</code>
        </li>
      ))}
    </ol>
  ),
}
