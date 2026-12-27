import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Stepper } from '../../../components/ui/stepper'

const steps = [{ label: 'Event details' }, { label: 'Venue and time' }, { label: 'Tickets', optional: true }, { label: 'Review' }]

const meta = {
  title: 'Components/Navigation/Stepper',
  component: Stepper,
  tags: ['beta'],
  args: { steps, activeStep: 1, orientation: 'horizontal', alternativeLabel: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    activeStep: { control: { type: 'range', min: 0, max: 4 } },
    steps: { control: false },
  },
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Flow: Story = {
  name: 'With buttons',
  render: function Render() {
    const [active, setActive] = useState(0)
    const done = active === steps.length
    return (
      <div className="flex max-w-2xl flex-col gap-6">
        <Stepper steps={steps} activeStep={active} />
        <p className="m-0 text-sm">{done ? 'All steps done: the event is published.' : `Step ${active + 1}: ${steps[active].label}`}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="small" disabled={active === 0} onClick={() => setActive(active - 1)}>
            Back
          </Button>
          <Button size="small" onClick={() => setActive(done ? 0 : active + 1)}>
            {done ? 'Start again' : active === steps.length - 1 ? 'Publish' : 'Next'}
          </Button>
        </div>
      </div>
    )
  },
}

export const AlternativeLabel: Story = { name: 'Labels below', args: { alternativeLabel: true, activeStep: 2 } }

export const Error: Story = {
  args: {
    activeStep: 2,
    steps: [steps[0], { label: 'Venue and time', error: true, description: 'The date is in the past' }, steps[2], steps[3]],
  },
}

export const NonLinear: Story = {
  name: 'Non-linear',
  render: function Render() {
    const [active, setActive] = useState(1)
    return <Stepper steps={steps} activeStep={active} onStepClick={setActive} />
  },
}

export const Vertical: Story = {
  render: function Render() {
    const [active, setActive] = useState(1)
    const next = (
      <div className="flex gap-2 pt-2">
        <Button variant="secondary" size="small" disabled={active === 0} onClick={() => setActive(active - 1)}>
          Back
        </Button>
        <Button size="small" onClick={() => setActive(active + 1)}>
          Next
        </Button>
      </div>
    )
    return (
      <Stepper
        orientation="vertical"
        activeStep={active}
        steps={[
          {
            label: 'Event details',
            description: 'Name, styles and description',
            content: <>Give the event a name and pick its styles.{next}</>,
          },
          { label: 'Venue and time', content: <>Choose where and when it happens.{next}</> },
          { label: 'Tickets', optional: true, content: <>Add a price, or leave it free.{next}</> },
          { label: 'Review', content: <>Check everything and publish.{next}</> },
        ]}
      />
    )
  },
}
