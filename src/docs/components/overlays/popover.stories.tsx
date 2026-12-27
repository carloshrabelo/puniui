import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Popover } from '../../../components/ui/popover'
import { Switch } from '../../../components/ui/switch'

const meta = {
  title: 'Components/Overlays/Popover',
  component: Popover,
  tags: ['beta'],
  args: { open: false, onClose: () => {}, anchorEl: null, placement: 'bottom-start', label: 'Event details', children: null },
  argTypes: {
    placement: { control: 'select', options: ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end', 'left', 'right'] },
    anchorEl: { control: false },
    children: { control: false },
  },
  render: function Render(args) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const [open, setOpen] = useState(false)
    return (
      <div className="min-h-64">
        <Button
          variant="secondary"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(event) => {
            setAnchor(event.currentTarget)
            setOpen(!open)
          }}
        >
          Details
        </Button>
        <Popover {...args} open={open} onClose={() => setOpen(false)} anchorEl={anchor} className="w-72 max-w-full">
          <p className="m-0 font-bold">Salsa night</p>
          <p className="m-0 mt-1 text-sm text-muted-foreground">Saturday, 22:00 · Rigueira Bar. Free class for beginners at 21:00.</p>
          <Button size="small" className="mt-3" onClick={() => setOpen(false)}>
            I am going
          </Button>
        </Popover>
      </div>
    )
  },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Settings: Story = {
  name: 'Small form',
  render: function Render() {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const [open, setOpen] = useState(false)
    const [distances, setDistances] = useState(true)
    const [past, setPast] = useState(false)
    return (
      <div className="flex min-h-64 justify-end">
        <Button
          variant="tool"
          size="small"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(event) => {
            setAnchor(event.currentTarget)
            setOpen(!open)
          }}
        >
          View options
        </Button>
        <Popover open={open} onClose={() => setOpen(false)} anchorEl={anchor} placement="bottom-end" label="View options">
          <div className="flex flex-col">
            <Switch label="Show distances" checked={distances} onChange={setDistances} />
            <Switch label="Show past events" checked={past} onChange={setPast} />
          </div>
        </Popover>
      </div>
    )
  },
}
