import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { Result } from '../../../components/ui/result'

const meta = {
  title: 'Components/Feedback/Result',
  component: Result,
  tags: ['beta'],
  args: {
    status: 'success',
    title: 'You are going!',
    subtitle: 'Salsa night at the Miradouro, Friday at 21:00. We sent the ticket to your email.',
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['success', 'error', 'info', 'warning', '403', '404', '500'] },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    extra: { control: false },
    icon: { control: false },
  },
} satisfies Meta<typeof Result>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <Result
      {...args}
      extra={
        <>
          <Button variant="secondary">See the ticket</Button>
          <Button>Back to the agenda</Button>
        </>
      }
    />
  ),
}

export const Statuses: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Result status="error" title="Payment failed" subtitle="Your card was not charged. Check the details and try again." />
      <Result status="warning" title="Almost full" subtitle="Only 3 places left for this workshop." />
      <Result status="info" title="Registration opens Monday" subtitle="We will remind you the day before." />
      <Result status="success" title="Event published" subtitle="It shows in the agenda now." />
    </div>
  ),
}

export const ErrorPages: Story = {
  name: 'Error pages',
  render: () => (
    <div className="grid gap-4 md:grid-cols-3">
      <Result
        status="404"
        title="Page not found"
        subtitle="This event may have been removed."
        extra={<Button size="small">Back to the agenda</Button>}
      />
      <Result status="403" title="Organisers only" subtitle="Sign in with the organiser account to edit this event." />
      <Result status="500" title="Something broke" subtitle="It is on our side. Try again in a minute." />
    </div>
  ),
}

export const WithDetails: Story = {
  name: 'With details',
  render: () => (
    <Result status="error" title="2 events could not be imported" subtitle="The others are in the agenda.">
      <ul className="m-0 rounded-2xl border-2 border-border bg-card p-4 pl-8 text-sm">
        <li>Row 4: the date is in the past.</li>
        <li>Row 9: the venue is missing.</li>
      </ul>
    </Result>
  ),
}
