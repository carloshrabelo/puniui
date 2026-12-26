import { CurrencyEurIcon, UsersThreeIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Countdown, Statistic } from '../../../components/ui/statistic'

const meta = {
  title: 'Components/Data display/Statistic',
  component: Statistic,
  subcomponents: { Countdown },
  tags: ['beta'],
  args: { title: 'Going this week', value: 1284, loading: false },
  argTypes: {
    trend: { control: 'inline-radio', options: [undefined, 'up', 'down'] },
    value: { control: 'number' },
    title: { control: 'text' },
    prefix: { control: false },
    suffix: { control: false },
    formatter: { control: false },
  },
} satisfies Meta<typeof Statistic>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Formatting: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      <Statistic title="Tickets sold" value={1284.5} precision={2} locale="pt-PT" prefix={<CurrencyEurIcon weight="bold" />} />
      <Statistic title="Dancers" value={312} prefix={<UsersThreeIcon weight="duotone" />} suffix="/ 400" />
      <Statistic title="Rating" value={4.8} precision={1} suffix="★" />
    </div>
  ),
}

export const Trends: Story = {
  render: () => (
    <div className="grid max-w-lg gap-4 sm:grid-cols-2">
      <Card>
        <Statistic title="New dancers" value={11.28} precision={2} suffix="%" trend="up" />
      </Card>
      <Card>
        <Statistic title="Cancellations" value={3.4} precision={1} suffix="%" trend="down" />
      </Card>
    </div>
  ),
}

export const Loading: Story = { args: { loading: true } }

export const CountdownStory: Story = {
  name: 'Countdown',
  render: () => {
    const [target, setTarget] = useState(() => Date.now() + 2 * 3600_000 + 30_000)
    const [shortTarget, setShortTarget] = useState(() => Date.now() + 15_000)
    const [done, setDone] = useState(false)
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-8">
          <Countdown title="Doors open in" value={target} />
          <Countdown title="Days to the festival" value={Date.now() + 12 * 86_400_000 + 5 * 3600_000} format="D [days] HH:mm" />
          <Countdown title="Offer ends" value={shortTarget} format="mm:ss.SSS" onFinish={() => setDone(true)} />
        </div>
        <p className="m-0 text-sm text-muted-foreground">
          {done ? 'The offer ended (onFinish ran).' : 'The last one ends in 15 seconds.'}{' '}
          <Button
            size="small"
            variant="ghost"
            onClick={() => {
              setTarget(Date.now() + 2 * 3600_000 + 30_000)
              setShortTarget(Date.now() + 15_000)
              setDone(false)
            }}
          >
            Restart
          </Button>
        </p>
      </div>
    )
  },
}
