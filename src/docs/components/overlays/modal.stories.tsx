import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Modal } from '../../../components/ui/modal'

const meta = {
  title: 'Components/Overlays/Modal',
  component: Modal,
  tags: ['beta'],
  args: { open: false, label: 'Ticket', disableBackdropClick: false, children: null },
  argTypes: { children: { control: false } },
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Show my ticket</Button>
        <Modal {...args} open={open} onClose={() => setOpen(false)}>
          <div className="flex w-72 max-w-full flex-col items-center gap-3 rounded-3xl border-2 border-b-4 border-border bg-card p-6 text-center text-card-foreground">
            <span className="text-5xl" aria-hidden="true">
              🎟️
            </span>
            <p className="m-0 font-display text-xl font-bold">Salsa night</p>
            <p className="m-0 text-sm text-muted-foreground">Saturday, 22:00 · Rigueira Bar</p>
            <Button variant="secondary" size="small" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </Modal>
      </>
    )
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
