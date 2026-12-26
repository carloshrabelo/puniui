import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Backdrop } from '../../../components/ui/backdrop'
import { Button } from '../../../components/ui/button'
import { Spinner } from '../../../components/ui/spinner'

const meta = {
  title: 'Components/Feedback/Backdrop',
  component: Backdrop,
  tags: ['beta'],
  args: { open: false, invisible: false },
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Show the backdrop</Button>
        <Backdrop {...args} open={open} onClick={() => setOpen(false)}>
          <div className="flex flex-col items-center gap-3 text-white">
            <Spinner size="large" />
            <p className="m-0 text-sm font-bold">Loading events… Click anywhere to close.</p>
          </div>
        </Backdrop>
      </>
    )
  },
} satisfies Meta<typeof Backdrop>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
