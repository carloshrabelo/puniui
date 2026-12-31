import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { notify, toast, Toaster } from '../../../components/ui/toaster'

const meta = {
  title: 'Components/Feedback/Toast',
  component: Toaster,
  tags: ['beta'],
  args: { max: 5, label: 'Notifications', closeLabel: 'Close' },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

export const Messages: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => toast('Link copied')}>
        Default
      </Button>
      <Button variant="secondary" color="success" onClick={() => toast.success('Event saved')}>
        Success
      </Button>
      <Button variant="secondary" color="error" onClick={() => toast.error('The event could not be saved')}>
        Error
      </Button>
      <Button variant="secondary" color="warning" onClick={() => toast.warning('You are offline')}>
        Warning
      </Button>
      <Button variant="secondary" color="info" onClick={() => toast.info('Times are in Lisbon time')}>
        Info
      </Button>
    </div>
  ),
}

export const Undo: Story = {
  name: 'Action',
  render: () => (
    <Button
      variant="secondary"
      color="error"
      onClick={() => {
        const id = toast('Removed from your list', {
          placement: 'bottom',
          action: (
            <Button variant="ghost" size="small" onClick={() => toast.dismiss(id)}>
              Undo
            </Button>
          ),
        })
      }}
    >
      Remove from my list
    </Button>
  ),
}

const wait = (ms: number, fail = false) => new Promise<void>((resolve, reject) => setTimeout(fail ? reject : resolve, ms))

export const Loading: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onClick={() => {
          const id = toast.loading('Publishing the event…')
          void wait(1500).then(() => toast.success('Event published', { id }))
        }}
      >
        Loading, then success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          void toast
            .promise(wait(1500, true), {
              loading: 'Uploading the poster…',
              success: 'Poster uploaded',
              error: 'The poster could not be uploaded',
            })
            .catch(() => {})
        }
      >
        Promise that fails
      </Button>
    </div>
  ),
}

export const Notifications: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          notify({
            title: 'New event near you',
            description: 'Salsa night at the Miradouro, Friday at 21:00.',
            color: 'info',
            action: (
              <Button size="small" onClick={() => notify.dismiss()}>
                See the event
              </Button>
            ),
          })
        }
      >
        With an action
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          notify({
            title: 'Ticket confirmed',
            description: 'We sent it to your email.',
            color: 'success',
            duration: null,
          })
        }
      >
        Stays until closed
      </Button>
    </div>
  ),
}

export const Placements: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['top-left', 'top', 'top-right', 'bottom-left', 'bottom', 'bottom-right'] as const).map((placement) => (
        <Button
          key={placement}
          variant="secondary"
          onClick={() => notify({ title: placement, description: 'A notification in this corner.', placement })}
        >
          {placement}
        </Button>
      ))}
    </div>
  ),
}

export const Queue: Story = {
  render: () => {
    let count = 0
    return (
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            for (let i = 0; i < 7; i++) toast(`Reminder ${++count}`, { placement: 'bottom' })
          }}
        >
          Show 7 at once
        </Button>
        <Button variant="ghost" onClick={() => toast.dismiss()}>
          Close all
        </Button>
      </div>
    )
  },
}
