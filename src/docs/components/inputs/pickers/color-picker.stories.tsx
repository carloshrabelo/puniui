import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { ColorPanel, ColorPicker, type ColorPickerProps } from '../../../../components/ui/color-picker'

const brand = ['#6d3fd9', '#e04fd6', '#0b7f9e', '#2b7a3b', '#ffc800', '#c62828', '#4b4b4b', '#ffffff']

function Controlled({ value: initial = '#6d3fd9', ...props }: Partial<ColorPickerProps>) {
  const [value, setValue] = useState(initial)
  return <ColorPicker label="Event colour" {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Inputs/Pickers/Color Picker',
  component: ColorPicker,
  subcomponents: { ColorPanel },
  tags: ['beta'],
  args: { label: 'Event colour', value: '#6d3fd9', onChange: () => {}, alpha: false, showText: true, size: 'medium', disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] }, presets: { control: false } },
  render: ({ onChange: _, ...args }) => <Controlled key={String(args.alpha)} {...args} presets={brand} />,
} satisfies Meta<typeof ColorPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Panel: Story = {
  render: () => {
    const [value, setValue] = useState('#0b7f9e')
    return (
      <div className="flex flex-wrap items-start gap-6">
        <div className="max-w-full rounded-2xl border-2 border-b-4 border-border bg-card p-3">
          <ColorPanel value={value} onChange={setValue} presets={brand} />
        </div>
        <div className="flex flex-col gap-2">
          <span className="rounded-xl px-4 py-3 font-bold text-white" style={{ background: value }}>
            Salsa night
          </span>
          <code className="text-xs">{value}</code>
        </div>
      </div>
    )
  },
}

export const Alpha: Story = {
  name: 'Opacity',
  render: () => <Controlled label="Overlay" alpha value="#6d3fd980" presets={['#00000080', '#6d3fd980', '#ffffffcc']} />,
}

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Controlled label="Colour only" showText={false} />
      <Controlled label="Small" size="small" value="#e04fd6" />
      <Controlled label="Disabled" disabled value="#2b7a3b" />
      <Controlled label="With error" error helperText="Too light for white text." value="#ffc800" />
    </div>
  ),
}
