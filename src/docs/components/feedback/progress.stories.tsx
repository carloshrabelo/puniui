import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { ProgressBar, ProgressCircle } from '../../../components/ui/progress-bar'
import { Spinner } from '../../../components/ui/spinner'

const meta = {
  title: 'Components/Feedback/Progress',
  component: ProgressBar,
  subcomponents: { ProgressCircle, Spinner },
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
      <div className="flex flex-wrap items-center gap-4">
        <Spinner size="small" color="primary" />
        <Spinner size="medium" color="primary" />
        <Spinner size="large" color="primary" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {(['success', 'error', 'warning', 'info'] as const).map((color) => (
          <Spinner key={color} color={color} size="large" />
        ))}
      </div>
    </div>
  ),
}

export const Circle: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <ProgressCircle label="Profile complete" value={25} size="small" />
      <ProgressCircle label="Profile complete" value={60} showValue />
      <ProgressCircle label="Places taken" value={42} max={48} showValue size="large" color="warning">
        42/48
      </ProgressCircle>
      <ProgressCircle label="Uploading" />
    </div>
  ),
}

export const Steps: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <ProgressBar label="Event form" value={2} max={4} steps={4} showLabel valueText="Step 2 of 4" />
      <ProgressBar label="Ticket checked in" value={3} max={3} steps={3} color="success" showLabel />
    </div>
  ),
}
