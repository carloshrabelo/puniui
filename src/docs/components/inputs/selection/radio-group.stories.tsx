import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { RadioGroup, type RadioGroupProps } from '../../../../components/ui/radio-group'

const levels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'masterclass', label: 'Masterclass (full)', disabled: true },
] as const

type Level = (typeof levels)[number]['value']

function Levels(props: Partial<RadioGroupProps<Level>>) {
  const [value, setValue] = useState<Level | null>(props.value === undefined ? 'intermediate' : props.value)
  return <RadioGroup label="Level" options={levels} {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Inputs/Selection/Radio Group',
  component: RadioGroup,
  tags: ['beta'],
  args: { label: 'Level', options: levels, value: 'intermediate', onChange: () => {}, row: false, color: 'primary', size: 'medium' },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'success', 'error', 'warning', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
  render: (args) => <Levels row={args.row} color={args.color} size={args.size} disabled={args.disabled} />,
} satisfies Meta<typeof RadioGroup<Level>>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Row: Story = { args: { row: true } }

export const HelperAndError: Story = {
  name: 'Helper text and errors',
  render: () => (
    <div className="flex flex-col gap-6">
      <Levels helperText="You can change it later." />
      <Levels value={null} required error helperText="Choose a level to continue." />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Levels label="Small" size="small" row />
      <Levels label="Large" size="large" row />
    </div>
  ),
}
