import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ChoiceCards } from '../../../../components/ui/choice-cards'

const tickets = [
  { value: 'day', title: 'Day ticket', description: 'Workshops on one day.', end: '€25' },
  { value: 'pass', title: 'Full pass', description: 'Every workshop and all three parties.', end: '€89' },
  { value: 'vip', title: 'VIP', description: 'Sold out.', end: '€150', disabled: true },
]

const meta = {
  title: 'Components/Inputs/Selection/Choice Cards',
  component: ChoiceCards,
  tags: ['beta', 'new'],
  args: { label: 'Ticket', options: tickets, value: 'pass', onChange: () => {} },
  argTypes: { options: { control: false }, value: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState<string | null>(args.multiple ? null : args.value)
    return (
      <div className="max-w-2xl">
        <ChoiceCards {...args} multiple={false} value={value} onChange={setValue} />
      </div>
    )
  },
} satisfies Meta<typeof ChoiceCards>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Multiple: Story = {
  name: 'Several cards',
  render: function Render() {
    const [value, setValue] = useState<string[]>(['class'])
    return (
      <div className="max-w-md">
        <ChoiceCards
          multiple
          label="Extras"
          options={[
            { value: 'class', title: 'Beginner class', description: 'One hour before the party.', end: '€5' },
            { value: 'dinner', title: 'Dinner', description: 'Tapas and a drink.', end: '€18' },
          ]}
          value={value}
          onChange={setValue}
        />
      </div>
    )
  },
}

export const Columns: Story = { name: 'In columns', args: { className: 'sm:grid-cols-3' } }

export const WithError: Story = {
  name: 'Helper text and errors',
  args: { value: null, required: true, error: true, helperText: 'Choose a ticket to go on.' },
}
