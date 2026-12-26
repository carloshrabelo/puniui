import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Alert } from '../../../components/ui/alert'
import { Button } from '../../../components/ui/button'

const severities = ['success', 'info', 'warning', 'error'] as const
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
  args: { severity: 'success', variant: 'standard', children: 'The event was published.' },
  argTypes: {
    severity: { control: 'inline-radio', options: severities },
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

export const Severities: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      {severities.map((severity) => (
        <Alert key={severity} severity={severity}>
          {messages[severity]}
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
          {severities.map((severity) => (
            <Alert key={severity} severity={severity} variant={variant}>
              {messages[severity]}
            </Alert>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Title: Story = {
  render: () => (
    <Alert severity="warning" title="Date not confirmed" className="max-w-lg">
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
          <Alert severity="info" onClose={() => setShown(false)}>
            New: follow a venue to see its events first.
          </Alert>
        ) : (
          <Button variant="secondary" size="small" onClick={() => setShown(true)} className="self-start">
            Show the alert again
          </Button>
        )}
        <Alert
          severity="error"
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
      <Alert severity="success" icon={<span className="text-xl">💃</span>}>
        You are going to Salsa night!
      </Alert>
      <Alert severity="info" icon={false}>
        No icon here.
      </Alert>
    </div>
  ),
}
