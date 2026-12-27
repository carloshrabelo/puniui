import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Card } from '../../../components/ui/card'
import { StackedCards } from '../../../components/ui/stacked-cards'

const changes = [
  { who: 'Ana Lima', what: 'Teacher → Organizer', when: 'Today, 10:42' },
  { who: 'Bruno Costa', what: 'Dancer → Teacher', when: 'Yesterday, 18:05' },
  { who: 'Carla Dias', what: 'Dancer → DJ', when: 'Mon, 21:30' },
]

const items = changes.map((change) => (
  <Card key={change.who} variant="outlined" className="py-3">
    <p className="m-0 font-bold">{change.who}</p>
    <p className="m-0 text-sm">{change.what}</p>
    <p className="m-0 mt-1 text-xs text-muted-foreground">{change.when}</p>
  </Card>
))

const meta = {
  title: 'Components/Surfaces/Stacked Cards',
  component: StackedCards,
  tags: ['beta'],
  args: { summary: 'Role changes', label: 'Role changes', children: '', defaultExpanded: false, showCount: true, variant: 'card' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['card', 'outlined'] },
    children: { control: false },
    summary: { control: 'text' },
  },
} satisfies Meta<typeof StackedCards>

export default meta
type Story = StoryObj<typeof meta>

// The cards are written in the story, not passed as an arg, so "Show code" can print them.
export const Basic: Story = { render: ({ children: _, ...args }) => <StackedCards {...args}>{items}</StackedCards> }

export const Sizes: Story = {
  name: 'One, two and many cards',
  render: () => (
    <div className="flex flex-col gap-6">
      <StackedCards summary="One new member" label="New members">
        {items.slice(0, 1)}
      </StackedCards>
      <StackedCards summary="Two venues changed" label="Venue changes">
        {items.slice(0, 2)}
      </StackedCards>
      <StackedCards summary="Role changes" label="Role changes" variant="outlined">
        {items}
      </StackedCards>
    </div>
  ),
}

function Controlled() {
  const [open, setOpen] = useState(true)
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm text-muted-foreground">The pile is {open ? 'open' : 'closed'}.</p>
      <StackedCards summary="Role changes" label="Role changes" expanded={open} onExpandedChange={setOpen}>
        {items}
      </StackedCards>
    </div>
  )
}

export const ControlledStack: Story = { name: 'Controlled', render: () => <Controlled /> }
