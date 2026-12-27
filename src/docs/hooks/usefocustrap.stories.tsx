import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { Button } from '../../components/ui/button'
import { TextField } from '../../components/ui/text-field'
import { useFocusTrap } from '../../hooks/use-focus-trap'
import { useHotkey } from '../../hooks/use-hotkey'

function Demo() {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  useFocusTrap(panel, open)
  useHotkey('escape', () => setOpen(false), { enabled: open, enableInFields: true })
  return (
    <div className="flex flex-col items-start gap-3">
      <Button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="trap-panel">
        Edit the class
      </Button>
      {open && (
        <div
          ref={panel}
          id="trap-panel"
          role="group"
          aria-label="Edit the class"
          className="flex w-full max-w-sm flex-col gap-3 rounded-2xl border-2 border-b-4 bg-card p-4 text-card-foreground"
        >
          <TextField label="Name" defaultValue="Bachata for beginners" />
          <TextField label="Teacher" defaultValue="Ana" />
          <div className="flex flex-wrap gap-3">
            <Button size="small" onClick={() => setOpen(false)}>
              Save
            </Button>
            <Button size="small" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

const meta = {
  title: 'Hooks/useFocusTrap',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
