import type { Meta, StoryObj } from '@storybook/react-vite'
import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion'
import { cn } from '../../lib/utils'

/** A dot that bounces, or stays still with a note when the system asks for less motion. */
function Bouncer() {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="flex max-w-md items-center gap-4 rounded-2xl border-2 p-4">
      <span aria-hidden="true" className={cn('size-8 shrink-0 rounded-full bg-primary', !reduced && 'animate-bounce')} />
      <p className="m-0 text-sm" data-testid="motion-state">
        {reduced ? 'Reduced motion is on: the dot stays still.' : 'Reduced motion is off: the dot bounces.'}
      </p>
    </div>
  )
}

const meta = {
  title: 'Hooks/usePrefersReducedMotion',
  component: Bouncer,
  tags: ['beta'],
} satisfies Meta<typeof Bouncer>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
