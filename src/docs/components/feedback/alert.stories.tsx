import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Alert } from '../../../components/ui/alert'
import { Button } from '../../../components/ui/button'

const colors = ['success', 'info', 'warning', 'error'] as const
const messages = {
  success: 'The event was published.',
  info: 'Times are shown in Lisbon time.',
  warning: 'This venue has not confirmed the date yet.',
  error: 'The event could not be saved. Try again.',
}

const meta = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['beta'],
  args: { color: 'success', variant: 'standard', children: 'The event was published.' },
  argTypes: {
    color: { control: 'inline-radio', options: colors },
    variant: { control: 'inline-radio', options: ['standard', 'filled', 'outlined'] },
    icon: { control: false },
    action: { control: false },
    title: { control: 'text' },
  },
  render: (args) => <Alert {...args} className="max-w-lg" />,
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Colors: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      {colors.map((color) => (
        <Alert key={color} color={color}>
          {messages[color]}
        </Alert>
      ))}
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-6">
      {(['filled', 'outlined'] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-3">
          {colors.map((color) => (
            <Alert key={color} color={color} variant={variant}>
              {messages[color]}
            </Alert>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Title: Story = {
  render: () => (
    <Alert color="warning" title="Date not confirmed" className="max-w-lg">
      The venue has not confirmed Saturday yet. We will let you know as soon as it does.
    </Alert>
  ),
}

export const Actions: Story = {
  render: function Render() {
    const [shown, setShown] = useState(true)
    return (
      <div className="flex max-w-lg flex-col gap-3">
        {shown ? (
          <Alert color="info" onClose={() => setShown(false)}>
            New: follow a venue to see its events first.
          </Alert>
        ) : (
          <Button variant="secondary" size="small" onClick={() => setShown(true)} className="self-start">
            Show the alert again
          </Button>
        )}
        <Alert
          color="error"
          action={
            <Button variant="ghost" size="small" color="error">
              Retry
            </Button>
          }
        >
          The map could not load.
        </Alert>
      </div>
    )
  },
}

export const Icons: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      <Alert color="success" icon={<span className="text-xl">💃</span>}>
        You are going to Salsa night!
      </Alert>
      <Alert color="info" icon={false}>
        No icon here.
      </Alert>
    </div>
  ),
}
