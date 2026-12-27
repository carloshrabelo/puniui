import type { Meta, StoryObj } from '@storybook/react-vite'
import { cn } from '../../lib/utils'
import { useInView } from '../../hooks/use-in-view'

function Item({ index }: { index: number }) {
  const [ref, inView] = useInView({ threshold: 0.6 })
  return (
    <li
      ref={ref}
      data-in-view={inView}
      className={cn(
        'rounded-2xl border-2 border-b-4 px-4 py-6 font-bold transition-[opacity,translate] duration-500 motion-reduce:transition-none',
        inView ? 'translate-y-0 bg-card opacity-100' : 'translate-y-4 opacity-30',
      )}
    >
      Class {index + 1} {inView ? '· in view' : ''}
    </li>
  )
}

function Demo() {
  return (
    <div data-testid="scroller" tabIndex={0} role="region" aria-label="Event list" className="h-64 overflow-y-auto p-1">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {Array.from({ length: 10 }, (_, index) => (
          <Item key={index} index={index} />
        ))}
      </ul>
    </div>
  )
}

const meta = {
  title: 'Hooks/useInView',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
