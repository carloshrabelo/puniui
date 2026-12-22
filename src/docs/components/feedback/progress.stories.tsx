import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { ProgressBar } from '../../../components/ui/progress-bar'
import { Spinner } from '../../../components/ui/spinner'

const meta = {
  title: 'Components/Feedback/Progress',
  component: ProgressBar,
  subcomponents: { Spinner },
  tags: ['beta'],
  args: { label: 'Checking spelling', value: 12, max: 28, showLabel: true, showValue: true, valueText: '12 of 28', color: 'primary' },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'success', 'error', 'warning', 'info'] },
    value: { control: { type: 'range', min: 0, max: 28 } },
  },
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Bar: Story = { render: (args) => <ProgressBar {...args} className="max-w-md" /> }

export const Indeterminate: Story = {
  render: () => <ProgressBar label="Loading events" showLabel className="max-w-md" />,
}

export const Colors: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-3">
      {(['primary', 'success', 'error', 'warning', 'info'] as const).map((color, i) => (
        <ProgressBar key={color} label={color} showLabel color={color} value={30 + i * 15} />
      ))}
    </div>
  ),
}

export const Live: Story = {
  render: function Render() {
    const [done, setDone] = useState(0)
    useEffect(() => {
      const timer = setInterval(() => setDone((current) => (current >= 28 ? 0 : current + 1)), 300)
      return () => clearInterval(timer)
    }, [])
    return (
      <ProgressBar label="Checking spelling" showLabel showValue value={done} max={28} valueText={`${done} of 28`} className="max-w-md" />
    )
  },
}

export const SpinnerStory: Story = {
  name: 'Spinner',
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <Spinner label="Loading events…" color="primary" size="small" />
      <div className="flex items-center gap-4">
        <Spinner size="small" color="primary" />
        <Spinner size="medium" color="primary" />
        <Spinner size="large" color="primary" />
      </div>
      <div className="flex items-center gap-4">
        {(['success', 'error', 'warning', 'info'] as const).map((color) => (
          <Spinner key={color} color={color} size="large" />
        ))}
      </div>
    </div>
  ),
}
