import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Accordion, AccordionGroup } from '../../../components/ui/accordion'

const meta = {
  title: 'Components/Surfaces/Accordion',
  component: Accordion,
  subcomponents: { AccordionGroup },
  tags: ['beta'],
  args: {
    summary: 'What should I bring?',
    children: 'Comfortable shoes with a smooth sole, water, and a fan if it is summer.',
    disabled: false,
    defaultExpanded: false,
  },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = { render: (args) => <Accordion {...args} className="max-w-md" /> }

const faq = [
  { q: 'Do I need a partner?', a: 'No. Teachers rotate partners during the class, so everyone dances with everyone.' },
  { q: 'Which level should I choose?', a: 'Beginner if you have never danced the style, Intermediate after a few months of classes.' },
  { q: 'Can I pay at the door?', a: 'Yes, in cash or by card. Online tickets are a little cheaper.' },
]

export const Group: Story = {
  render: () => (
    <AccordionGroup className="max-w-md">
      {faq.map(({ q, a }, index) => (
        <Accordion key={q} summary={q} defaultExpanded={index === 0}>
          {a}
        </Accordion>
      ))}
    </AccordionGroup>
  ),
}

export const Exclusive: Story = {
  name: 'Only one open',
  render: () => (
    <AccordionGroup exclusive className="max-w-md">
      {faq.map(({ q, a }) => (
        <Accordion key={q} summary={q}>
          {a}
        </Accordion>
      ))}
    </AccordionGroup>
  ),
}

export const Secondary: Story = {
  name: 'Secondary text and disabled',
  render: () => (
    <AccordionGroup className="max-w-md">
      <Accordion summary="Classes" secondary="4 this week">
        Monday to Thursday at 19:30.
      </Accordion>
      <Accordion summary="Socials" secondary="2 this week">
        Friday and Saturday from 22:00.
      </Accordion>
      <Accordion summary="Workshops" secondary="None yet" disabled>
        Nothing here.
      </Accordion>
    </AccordionGroup>
  ),
}

export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false)
    return (
      <div className="flex max-w-md flex-col gap-3">
        <p className="m-0 text-sm text-muted-foreground">The panel is {open ? 'open' : 'closed'}.</p>
        <Accordion summary="Opening hours" expanded={open} onChange={setOpen}>
          Every day from 18:00 to 02:00.
        </Accordion>
      </div>
    )
  },
}
