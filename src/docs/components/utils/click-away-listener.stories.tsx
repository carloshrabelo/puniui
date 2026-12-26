import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { ClickAwayListener } from '../../../components/ui/click-away-listener'

const meta = {
  title: 'Components/Utils/Click-Away Listener',
  component: ClickAwayListener,
  tags: ['beta'],
  args: { onClickAway: () => {}, mouseEvent: 'pointerdown', disabled: false, children: null },
  argTypes: { mouseEvent: { control: 'inline-radio', options: ['pointerdown', 'pointerup', 'click'] }, children: { control: false } },
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    const [count, setCount] = useState(0)
    return (
      <div className="flex min-h-48 flex-col gap-3">
        <ClickAwayListener
          {...args}
          disabled={!open || args.disabled}
          onClickAway={() => {
            setOpen(false)
            setCount((n) => n + 1)
          }}
        >
          <div className="relative self-start">
            <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
              Open the panel
            </Button>
            {open && (
              <div className="absolute top-full left-0 z-10 mt-2 w-64 rounded-2xl border-2 border-b-4 border-border bg-popover p-3 text-sm text-popover-foreground shadow-md">
                Click inside: it stays. Click anywhere else: it closes.
              </div>
            )}
          </div>
        </ClickAwayListener>
        <p className="m-0 text-xs text-muted-foreground">Closed by a click away {count} times.</p>
      </div>
    )
  },
} satisfies Meta<typeof ClickAwayListener>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
