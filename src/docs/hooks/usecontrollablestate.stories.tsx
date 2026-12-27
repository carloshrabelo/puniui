import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { useControllableState } from '../../hooks/use-controllable-state'

function Counter({ value, defaultValue = 0, onChange }: { value?: number; defaultValue?: number; onChange?: (value: number) => void }) {
  const [count, setCount] = useControllableState({ value, defaultValue, onChange })
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="small" variant="secondary" onClick={() => setCount((n) => n - 1)} aria-label="Less">
        −
      </Button>
      <output className="w-8 text-center text-lg font-bold">{count}</output>
      <Button size="small" variant="secondary" onClick={() => setCount((n) => n + 1)} aria-label="More">
        +
      </Button>
    </div>
  )
}

function Demo() {
  const [value, setValue] = useState(5)
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <p className="mt-0 font-bold">Uncontrolled</p>
        <Counter defaultValue={1} />
      </div>
      <div>
        <p className="mt-0 font-bold">Controlled by the page: {value}</p>
        <Counter value={value} onChange={setValue} />
        <Button className="mt-3" size="small" variant="ghost" onClick={() => setValue(0)}>
          Reset from outside
        </Button>
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/useControllableState',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
