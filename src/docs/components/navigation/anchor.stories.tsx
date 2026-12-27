import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { Anchor, type AnchorItem } from '../../../components/ui/anchor'

const sections = [
  { id: 'anchor-about', title: 'About' },
  { id: 'anchor-schedule', title: 'Schedule' },
  { id: 'anchor-classes', title: 'Classes', parent: 'anchor-schedule' },
  { id: 'anchor-social', title: 'Social', parent: 'anchor-schedule' },
  { id: 'anchor-venue', title: 'Venue' },
  { id: 'anchor-tickets', title: 'Tickets' },
]

const items: AnchorItem[] = [
  { href: '#anchor-about', title: 'About' },
  {
    href: '#anchor-schedule',
    title: 'Schedule',
    children: [
      { href: '#anchor-classes', title: 'Classes' },
      { href: '#anchor-social', title: 'Social' },
    ],
  },
  { href: '#anchor-venue', title: 'Venue' },
  { href: '#anchor-tickets', title: 'Tickets' },
]

function Sections({ prefix = '' }: { prefix?: string }) {
  return sections.map((section) => (
    <section key={section.id} id={prefix + section.id} className="min-h-48 border-b-2 border-border py-4 outline-none">
      <h3 className={section.parent ? 'm-0 text-base font-semibold' : 'm-0 text-lg font-semibold'}>{section.title}</h3>
      <p className="m-0 mt-2 text-sm text-muted-foreground">Details about the {section.title.toLowerCase()} of the Salsa night.</p>
    </section>
  ))
}

const meta = {
  title: 'Components/Navigation/Anchor',
  component: Anchor,
  tags: ['beta'],
  args: { items, direction: 'vertical', offset: 0, label: 'On this page' },
  argTypes: { items: { control: false }, container: { control: false }, direction: { control: false } },
  render: function Render(args) {
    const scroller = useRef<HTMLDivElement>(null)
    const [current, setCurrent] = useState('')
    return (
      <div className="flex flex-col gap-3">
        <div className="flex h-80 gap-6 rounded-2xl border-2 border-border bg-card p-4">
          <div ref={scroller} tabIndex={0} role="region" aria-label="Event guide" className="min-w-0 flex-1 overflow-y-auto pr-2">
            <Sections />
          </div>
          <Anchor {...args} container={scroller} onChange={setCurrent} className="w-40 shrink-0" />
        </div>
        <p className="m-0 text-sm text-muted-foreground">
          In view: <strong className="text-foreground">{current}</strong>
        </p>
      </div>
    )
  },
} satisfies Meta<typeof Anchor>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Horizontal: Story = {
  render: function Render() {
    const scroller = useRef<HTMLDivElement>(null)
    const flat = items.map(({ href, title }) => ({ href: href.replace('#', '#h-'), title }))
    return (
      <div className="flex h-80 flex-col rounded-2xl border-2 border-border bg-card">
        <Anchor items={flat} direction="horizontal" container={scroller} offset={8} className="shrink-0 px-4" />
        <div ref={scroller} tabIndex={0} role="region" aria-label="Event guide" className="min-h-0 flex-1 overflow-y-auto px-4">
          <Sections prefix="h-" />
        </div>
      </div>
    )
  },
}
