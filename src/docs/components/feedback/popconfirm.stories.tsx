import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Popconfirm } from '../../../components/ui/popconfirm'

const meta = {
  title: 'Components/Feedback/Popconfirm',
  component: Popconfirm,
  tags: ['beta'],
  args: {
    title: 'Leave the event?',
    description: 'You will stop getting reminders.',
    okText: 'Leave',
    cancelText: 'Stay',
    placement: 'top',
    children: <span />,
  },
  argTypes: {
    okColor: { control: 'inline-radio', options: [undefined, 'primary', 'success', 'error', 'warning', 'info'] },
    placement: { control: 'select', options: ['top', 'bottom', 'left', 'right', 'top-start', 'bottom-start'] },
    children: { control: false },
  },
  parameters: { docs: { story: { height: '220px' } } },
} satisfies Meta<typeof Popconfirm>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: function Render(args) {
    const [left, setLeft] = useState(false)
    return (
      <div className="flex flex-col items-start gap-3 pt-28">
        <Popconfirm {...args} onConfirm={() => setLeft(true)}>
          <Button variant="secondary">Leave the event</Button>
        </Popconfirm>
        <p className="m-0 text-sm text-muted-foreground">{left ? 'You left the event.' : 'You are going.'}</p>
      </div>
    )
  },
}

export const Destructive: Story = {
  render: () => (
    <div className="pt-28">
      <Popconfirm title="Delete this event?" description="This cannot be undone." okText="Delete" okColor="error">
        <Button color="error">Delete</Button>
      </Popconfirm>
    </div>
  ),
}

export const Async: Story = {
  render: function Render() {
    const [result, setResult] = useState('')
    return (
      <div className="flex flex-col items-start gap-3 pt-28">
        <div className="flex flex-wrap gap-3">
          <Popconfirm
            title="Publish the event?"
            okText="Publish"
            icon={false}
            onConfirm={() => new Promise<void>((resolve) => setTimeout(() => (setResult('Published.'), resolve()), 1200))}
          >
            <Button variant="secondary">Publish</Button>
          </Popconfirm>
          <Popconfirm
            title="Send to 48 people?"
            okText="Send"
            onConfirm={() =>
              new Promise<void>((_, reject) => setTimeout(() => (setResult('Sending failed: the popover stays open.'), reject()), 1200))
            }
          >
            <Button variant="secondary">Send (fails)</Button>
          </Popconfirm>
        </div>
        <p className="m-0 text-sm text-muted-foreground">{result || 'Nothing yet.'}</p>
      </div>
    )
  },
}
