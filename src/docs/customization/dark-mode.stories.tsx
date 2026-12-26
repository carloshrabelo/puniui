import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Chip } from '../../components/ui/chip'
import { Switch } from '../../components/ui/switch'

function Sample() {
  return (
    <Card className="flex flex-col gap-3">
      <h3 className="m-0 text-lg font-semibold">Salsa social night</h3>
      <p className="m-0 text-sm text-muted-foreground">Friday, 21:00 · Lisbon</p>
      <div className="flex flex-wrap gap-2">
        <Chip>Free</Chip>
        <span className="text-sm font-bold text-success-ink">Going</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="small">Join</Button>
        <Button size="small" variant="secondary">
          Share
        </Button>
      </div>
    </Card>
  )
}

/** The same components in light and in dark: the `dark` class on an ancestor switches every token. */
function SideBySide() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl bg-background p-4 text-foreground">
        <Sample />
      </div>
      <div className="dark rounded-2xl bg-background p-4 text-foreground">
        <Sample />
      </div>
    </div>
  )
}

function Toggle() {
  const [dark, setDark] = useState(true)
  return (
    <div className="flex flex-col gap-3">
      <Switch label="Dark mode" checked={dark} onChange={setDark} />
      <div className={`${dark ? 'dark' : ''} rounded-2xl bg-background p-4 text-foreground transition-colors`}>
        <Sample />
      </div>
    </div>
  )
}

const meta = {
  title: 'Customization/Dark mode',
  component: SideBySide,
  tags: ['beta'],
} satisfies Meta<typeof SideBySide>

export default meta
type Story = StoryObj<typeof meta>

export const LightAndDark: Story = { name: 'Light and dark' }

export const Toggling: Story = { render: () => <Toggle /> }
