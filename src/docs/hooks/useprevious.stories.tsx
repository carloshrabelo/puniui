import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { usePrevious } from '../../hooks/use-previous'

function Demo() {
  const [price, setPrice] = useState(12)
  const previous = usePrevious(price)
  const trend = previous === undefined ? '' : price > previous ? '▲ up' : price < previous ? '▼ down' : ''
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="m-0 text-2xl font-bold">
        €{price} <span className="text-base text-muted-foreground">{trend}</span>
      </p>
      <p className="m-0 text-sm text-muted-foreground" data-testid="previous">
        Before: {previous === undefined ? 'nothing yet' : `€${previous}`}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button size="small" variant="secondary" onClick={() => setPrice((p) => p + 2)}>
          Raise
        </Button>
        <Button size="small" variant="secondary" onClick={() => setPrice((p) => Math.max(0, p - 2))}>
          Lower
        </Button>
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/usePrevious',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
