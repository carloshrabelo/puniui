import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { useInterval } from '../../hooks/use-interval'
import { useTimeout } from '../../hooks/use-timeout'

function Demo() {
  const [running, setRunning] = useState(true)
  const [beats, setBeats] = useState(0)
  const [hint, setHint] = useState(false)
  useInterval(() => setBeats((n) => n + 1), running ? 500 : null)
  useTimeout(() => setHint(true), 3000)
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="m-0 text-2xl font-bold" data-testid="beats">
        {beats} beats
      </p>
      <Button size="small" variant="secondary" onClick={() => setRunning((r) => !r)}>
        {running ? 'Pause' : 'Play'}
      </Button>
      {hint && <p className="m-0 text-sm text-muted-foreground">Salsa runs at about 180 beats a minute; this is 120.</p>}
    </div>
  )
}

const meta = {
  title: 'Hooks/useInterval',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
