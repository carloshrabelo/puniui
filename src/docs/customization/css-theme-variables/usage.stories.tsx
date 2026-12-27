import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Checkbox } from '../../../components/ui/checkbox'
import { Switch } from '../../../components/ui/switch'

function Controls() {
  const [on, setOn] = useState(true)
  const [checked, setChecked] = useState(true)
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Join</Button>
      <Switch label="Reminders" checked={on} onChange={setOn} />
      <Checkbox label="Beginners" checked={checked} onChange={setChecked} />
      <span className="font-bold text-primary-ink">Primary text</span>
    </div>
  )
}

/** Part of the page with its own primary: the variables set on an element apply to everything inside. */
function Scoped() {
  // The ink (the colour as text) needs a lighter shade on the dark background, so it is set per mode.
  const pink = { '--primary': '#c2185b', '--primary-shadow': '#880e4f', '--ring': '#c2185b' } as CSSProperties
  return (
    <div className="flex flex-col gap-4">
      <Controls />
      <div style={pink} className="rounded-2xl border-2 border-dashed p-4 [--primary-ink:#c2185b] dark:[--primary-ink:#f48fb1]">
        <Controls />
      </div>
    </div>
  )
}

/** Changing a variable at run time: no re-render of the components, the browser repaints them. */
function Runtime() {
  const [primary, setPrimary] = useState('#6d3fd9')
  return (
    <div
      style={
        {
          '--primary': primary,
          '--primary-shadow': `color-mix(in oklab, ${primary}, black 30%)`,
          '--ring': primary,
        } as CSSProperties
      }
      // As text, the colour itself in light mode and a lighter mix of it on the dark background.
      className="flex flex-col gap-4 [--primary-ink:var(--primary)] dark:[--primary-ink:color-mix(in_oklab,var(--primary),white_45%)]"
    >
      <label className="flex items-center gap-3 text-sm font-bold">
        Primary colour
        <input type="color" value={primary} onChange={(event) => setPrimary(event.target.value)} className="h-9 w-14 cursor-pointer" />
        <span className="font-mono text-xs">{primary}</span>
      </label>
      <Controls />
    </div>
  )
}

const meta = {
  title: 'Customization/CSS theme variables/Usage',
  component: Scoped,
  tags: ['beta'],
} satisfies Meta<typeof Scoped>

export default meta
type Story = StoryObj<typeof meta>

export const ScopedOverride: Story = { name: 'Scoped override' }

export const RuntimeChange: Story = { name: 'Run-time change', render: () => <Runtime /> }
