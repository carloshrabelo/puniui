import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Rating } from '../../../../components/ui/rating'

const meta = {
  title: 'Components/Inputs/Selection/Rating',
  component: Rating,
  tags: ['beta'],
  args: { value: 3, max: 5, size: 'medium', readOnly: false, disabled: false, label: 'Rate the event' },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium', 'large'] } },
  render: function Render(args) {
    const [value, setValue] = useState<number | null>(3)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Rating {...args} value={value} onChange={setValue} />
        <span className="text-sm text-muted-foreground">{value === null ? 'No rating' : `${value} of ${args.max}`}</span>
      </div>
    )
  },
} satisfies Meta<typeof Rating>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const ReadOnly: Story = {
  name: 'Read only',
  render: () => (
    <div className="flex flex-col gap-2 text-sm">
      {[4.5, 3.7, 2].map((score) => (
        <div key={score} className="flex flex-wrap items-center gap-2">
          <Rating readOnly value={score} size="small" label="Average rating" />
          <span className="font-bold tabular-nums">{score}</span>
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Rating readOnly value={4} size="small" />
      <Rating readOnly value={4} />
      <Rating readOnly value={4} size="large" />
    </div>
  ),
}

export const Max: Story = {
  name: 'Number of stars',
  render: function Render() {
    const [value, setValue] = useState<number | null>(7)
    return <Rating max={10} value={value} onChange={setValue} size="small" label="Rate the DJ" />
  },
}
