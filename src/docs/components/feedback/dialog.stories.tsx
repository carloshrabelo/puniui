import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Dialog } from '../../../components/ui/dialog'
import { TextField } from '../../../components/ui/text-field'

type Args = Partial<ComponentProps<typeof Dialog>>

function Demo({ trigger = 'Open dialog', ...props }: Args & { trigger?: string }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      <Dialog
        title="Leave the event?"
        description="You will no longer get reminders for Salsa night."
        actions={
          <>
            <Button variant="ghost" onClick={close}>
              Stay
            </Button>
            <Button color="error" onClick={close}>
              Leave
            </Button>
          </>
        }
        {...props}
        open={open}
        onClose={close}
      />
    </>
  )
}

const meta = {
  title: 'Components/Feedback/Dialog',
  component: Dialog,
  tags: ['beta'],
  args: {
    open: false,
    onClose: () => {},
    title: 'Leave the event?',
    maxWidth: 'sm',
    fullScreen: false,
    showCloseButton: false,
    alert: false,
  },
  argTypes: {
    maxWidth: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    title: { control: 'text' },
    description: { control: 'text' },
    children: { control: false },
    actions: { control: false },
  },
  render: ({ title, description, maxWidth, fullScreen, showCloseButton, alert }) => (
    <Demo
      title={title}
      description={description}
      maxWidth={maxWidth}
      fullScreen={fullScreen}
      showCloseButton={showCloseButton}
      alert={alert}
    />
  ),
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Form: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false)
    const close = () => setOpen(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Suggest a venue</Button>
        <Dialog
          open={open}
          onClose={close}
          title="Suggest a venue"
          description="We will check it and add it to the map."
          showCloseButton
          maxWidth="md"
          actions={
            <>
              <Button variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button onClick={close}>Send</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4 pb-2">
            <TextField label="Name" fullWidth placeholder="Rigueira Bar" />
            <TextField label="Address" fullWidth placeholder="Rua da Rosa 123, Lisbon" />
            <TextField label="Notes" fullWidth multiline placeholder="Which nights, which styles…" />
          </div>
        </Dialog>
      </>
    )
  },
}

export const Alert: Story = {
  name: 'Alert dialog',
  render: () => (
    <Demo trigger="Delete event" alert title="Delete the event?" description="This cannot be undone. The 42 people going will be told." />
  ),
}

export const Scrolling: Story = {
  name: 'Long content',
  render: () => (
    <Demo trigger="Read the rules" title="Community rules" description={undefined} showCloseButton actions={<Button>I agree</Button>}>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>
          {i + 1}. Be kind on the dance floor: ask, accept a no with a smile, and keep the space safe for everyone. Clean shoes, fresh
          breath and a towel go a long way.
        </p>
      ))}
    </Demo>
  ),
}

export const FullScreen: Story = {
  render: () => <Demo trigger="Open full screen" fullScreen showCloseButton />,
}
