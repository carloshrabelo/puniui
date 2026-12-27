import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Checkbox } from '../../../../components/ui/checkbox'

const meta = {
  title: 'Components/Inputs/Selection/Checkbox',
  component: Checkbox,
  tags: ['beta'],
  args: { label: 'Only free events', defaultChecked: true, color: 'primary', size: 'medium', disabled: false },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'success', 'error', 'warning', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const States: Story = {
  render: () => (
    <div className="flex flex-col items-start">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Indeterminate" indeterminate />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled and checked" disabled defaultChecked />
    </div>
  ),
}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-x-6">
      {(['primary', 'success', 'error', 'warning', 'info'] as const).map((color) => (
        <Checkbox key={color} label={color} color={color} defaultChecked />
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-x-6">
      <Checkbox label="Small" size="small" defaultChecked />
      <Checkbox label="Medium" defaultChecked />
      <Checkbox label="Large" size="large" defaultChecked />
    </div>
  ),
}

const styles = ['Salsa', 'Bachata', 'Kizomba']

export const SelectAll: Story = {
  name: 'Select all',
  render: function Render() {
    const [on, setOn] = useState(['Bachata'])
    const all = on.length === styles.length
    return (
      <div className="flex flex-col">
        <Checkbox label="All styles" checked={all} indeterminate={on.length > 0 && !all} onChange={() => setOn(all ? [] : [...styles])} />
        <div className="ml-9 flex flex-col">
          {styles.map((style) => (
            <Checkbox
              key={style}
              label={style}
              checked={on.includes(style)}
              onChange={(checked) => setOn(checked ? [...on, style] : on.filter((s) => s !== style))}
            />
          ))}
        </div>
      </div>
    )
  },
}
