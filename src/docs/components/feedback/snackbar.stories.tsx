import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Alert } from '../../../components/ui/alert'
import { Button } from '../../../components/ui/button'
import { Snackbar, type SnackbarOrigin } from '../../../components/ui/snackbar'

const meta = {
  title: 'Components/Feedback/Snackbar',
  component: Snackbar,
  tags: ['beta'],
  args: { open: false, message: 'Event saved', autoHideDuration: 5000 },
  argTypes: { message: { control: 'text' }, action: { control: false }, children: { control: false }, anchorOrigin: { control: 'object' } },
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Save the event</Button>
        <Snackbar {...args} open={open} onClose={() => setOpen(false)} />
      </>
    )
  },
} satisfies Meta<typeof Snackbar>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithAction: Story = {
  name: 'Action',
  render: function Render() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button variant="secondary" color="error" onClick={() => setOpen(true)}>
          Remove from my list
        </Button>
        <Snackbar
          open={open}
          onClose={() => setOpen(false)}
          message="Removed from your list"
          action={
            <Button
              variant="ghost"
              size="small"
              onClick={() => setOpen(false)}
              className="text-background hover:bg-white/15 hover:text-background"
            >
              Undo
            </Button>
          }
        />
      </>
    )
  },
}

export const Positions: Story = {
  render: function Render() {
    const [origin, setOrigin] = useState<SnackbarOrigin | null>(null)
    const origins: SnackbarOrigin[] = [
      { vertical: 'top', horizontal: 'left' },
      { vertical: 'top', horizontal: 'center' },
      { vertical: 'top', horizontal: 'right' },
      { vertical: 'bottom', horizontal: 'left' },
      { vertical: 'bottom', horizontal: 'center' },
      { vertical: 'bottom', horizontal: 'right' },
    ]
    return (
      <div className="grid max-w-md grid-cols-3 gap-2">
        {origins.map((o) => (
          <Button key={`${o.vertical}-${o.horizontal}`} variant="secondary" size="small" onClick={() => setOrigin(o)}>
            {o.vertical} {o.horizontal}
          </Button>
        ))}
        <Snackbar
          open={origin !== null}
          onClose={() => setOrigin(null)}
          anchorOrigin={origin ?? undefined}
          message={origin ? `At the ${origin.vertical} ${origin.horizontal}` : ''}
        />
      </div>
    )
  },
}

export const WithAlert: Story = {
  name: 'With an alert',
  render: function Render() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button color="success" onClick={() => setOpen(true)}>
          Publish
        </Button>
        <Snackbar open={open} onClose={() => setOpen(false)}>
          <Alert severity="success" variant="filled" onClose={() => setOpen(false)} role="presentation" className="shadow-md">
            The event was published.
          </Alert>
        </Snackbar>
      </>
    )
  },
}
