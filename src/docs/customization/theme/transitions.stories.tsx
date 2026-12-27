import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Fade, Grow } from '../../../components/ui/transitions'

/** One box per keyframe animation of the theme; Replay remounts them so they play again. */
function Animations() {
  const [run, setRun] = useState(0)
  const animations = [
    ['animate-pop-in', 'pop-in · 220ms, overshoot'],
    ['animate-bounce-in', 'bounce-in · 320ms'],
    ['animate-slide-up', 'slide-up · 220ms'],
    ['animate-month-next', 'month-next · 200ms'],
    ['animate-month-previous', 'month-previous · 200ms'],
  ] as const
  return (
    <div className="flex flex-col gap-4">
      <div key={run} className="grid gap-3 sm:grid-cols-3">
        {animations.map(([cls, label]) => (
          <div key={cls} className="flex flex-col items-center gap-2 overflow-hidden rounded-2xl border-2 border-border bg-card p-4">
            <div className={`size-12 rounded-xl bg-primary ${cls}`} />
            <code className="text-xs">{label}</code>
          </div>
        ))}
        <div className="flex flex-col items-center gap-2 overflow-hidden rounded-2xl border-2 border-border bg-card p-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-neutral">
            <div className="absolute inset-y-0 w-2/5 animate-progress-indeterminate rounded-full bg-primary" />
          </div>
          <code className="text-xs">progress-indeterminate · 1.4s</code>
        </div>
      </div>
      <div>
        <Button size="small" variant="secondary" onClick={() => setRun(run + 1)}>
          Replay
        </Button>
      </div>
    </div>
  )
}

function Components() {
  const [shown, setShown] = useState(true)
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button size="small" variant="secondary" onClick={() => setShown(!shown)}>
          {shown ? 'Hide' : 'Show'}
        </Button>
      </div>
      <div className="flex flex-wrap gap-4">
        <Fade in={shown}>
          <div className="rounded-2xl border-2 border-border bg-card p-4 text-sm">Fade</div>
        </Fade>
        <Grow in={shown}>
          <div className="rounded-2xl border-2 border-border bg-card p-4 text-sm">Grow</div>
        </Grow>
        <Fade in={shown} timeout={600}>
          <div className="rounded-2xl border-2 border-border bg-card p-4 text-sm">Fade, 600ms</div>
        </Fade>
      </div>
    </div>
  )
}

const meta = {
  title: 'Customization/Theme/Transitions',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Keyframes: Story = { render: () => <Animations /> }

export const TransitionComponents: Story = { name: 'Transition components', render: () => <Components /> }

export const Utilities: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        className="rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold transition-colors duration-200 hover:border-primary hover:text-primary-ink"
      >
        transition-colors duration-200
      </button>
      <button
        type="button"
        className="rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold transition-transform duration-200 ease-out hover:scale-105 active:scale-95"
      >
        transition-transform ease-out
      </button>
    </div>
  ),
}
