import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

function EventCard() {
  return (
    <div className="@container">
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-b-4 border-border bg-card p-4 @sm:flex-row @sm:items-center">
        <div className="h-24 shrink-0 rounded-xl bg-primary/20 @sm:size-20" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate text-lg font-semibold">Salsa at the Miradouro</h3>
          <p className="m-0 text-sm text-muted-foreground">Sunday, 18:00 · Lisbon</p>
        </div>
        <span className="hidden text-sm font-bold text-primary-ink @md:block">Free</span>
      </div>
    </div>
  )
}

function Resizable() {
  const [width, setWidth] = useState(300)
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-wrap items-center gap-3 text-sm">
        Container width
        <input type="range" min={220} max={640} value={width} onChange={(event) => setWidth(Number(event.target.value))} />
        <code>{width}px</code>
      </label>
      <div style={{ width, maxWidth: '100%' }}>
        <EventCard />
      </div>
    </div>
  )
}

const meta = {
  title: 'Customization/Theme/Container queries',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = { render: () => <Resizable /> }
