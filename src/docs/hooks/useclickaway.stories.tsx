import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { Button } from '../../components/ui/button'
import { useClickAway } from '../../hooks/use-click-away'

function Demo() {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useClickAway(panel, () => setOpen(false), { enabled: open, ignore: [button.current] })
  return (
    <div className="relative flex flex-col items-start gap-3">
      <Button ref={button} variant="secondary" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Filters
      </Button>
      {open && (
        <div ref={panel} data-testid="panel" className="w-64 rounded-2xl border-2 border-b-4 bg-popover p-4 text-popover-foreground">
          Click anywhere outside this panel to close it.
        </div>
      )}
    </div>
  )
}

const meta = {
  title: 'Hooks/useClickAway',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
