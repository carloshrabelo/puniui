import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { type Placement, Popper } from '../../../components/ui/popper'

const placements: Placement[] = ['top-start', 'top', 'top-end', 'left', 'right', 'bottom-start', 'bottom', 'bottom-end']

const meta = {
  title: 'Components/Overlays/Popper',
  component: Popper,
  tags: ['beta'],
  args: { open: false, anchorEl: null, placement: 'bottom', offset: 8, disableFlip: false, children: null },
  argTypes: {
    placement: { control: 'select', options: placements },
    anchorEl: { control: false },
    children: { control: false },
  },
  render: function Render(args) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const [open, setOpen] = useState(false)
    return (
      <div className="flex min-h-56 items-center justify-center">
        <Button
          variant="secondary"
          aria-expanded={open}
          onClick={(event) => {
            setAnchor(event.currentTarget)
            setOpen(!open)
          }}
        >
          {open ? 'Hide' : 'Show'} the popper
        </Button>
        <Popper {...args} open={open} anchorEl={anchor}>
          {(side) => (
            <div className="rounded-xl border-2 border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
              On the <strong>{side}</strong>
            </div>
          )}
        </Popper>
      </div>
    )
  },
} satisfies Meta<typeof Popper>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Placements: Story = {
  render: function Render() {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const [placement, setPlacement] = useState<Placement>('top')
    return (
      <div className="flex flex-col items-center gap-16 py-10">
        <div ref={setAnchor} className="rounded-2xl border-2 border-dashed border-primary/60 px-6 py-4 text-sm font-bold">
          Anchor
        </div>
        <div className="flex max-w-md flex-wrap justify-center gap-2">
          {placements.map((p) => (
            <Button key={p} size="small" variant={p === placement ? 'primary' : 'secondary'} onClick={() => setPlacement(p)}>
              {p}
            </Button>
          ))}
        </div>
        <Popper open anchorEl={anchor} placement={placement} disablePortal>
          <div className="rounded-xl bg-foreground px-3 py-1.5 text-xs font-bold text-background">{placement}</div>
        </Popper>
      </div>
    )
  },
}
