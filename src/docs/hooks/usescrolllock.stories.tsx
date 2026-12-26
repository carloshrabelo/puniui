import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { useScrollLock } from '../../hooks/use-scroll-lock'

function Demo() {
  const [locked, setLocked] = useState(false)
  useScrollLock(locked)
  return (
    <div className="flex flex-col items-start gap-3">
      <Button size="small" variant={locked ? 'primary' : 'secondary'} aria-pressed={locked} onClick={() => setLocked((l) => !l)}>
        {locked ? 'Unlock scrolling' : 'Lock scrolling'}
      </Button>
      <p className="m-0 text-sm text-muted-foreground">While locked, the docs page does not scroll with the wheel or touch.</p>
    </div>
  )
}

const meta = {
  title: 'Hooks/useScrollLock',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
