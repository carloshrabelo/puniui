import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Slider } from '../../../../components/ui/slider'

const meta = {
  title: 'Components/Inputs/Selection/Slider',
  component: Slider,
  tags: ['beta'],
  args: {
    label: 'Distance',
    value: 5,
    onChange: () => {},
    min: 0,
    max: 20,
    step: 1,
    valueLabelDisplay: 'auto',
    color: 'primary',
    size: 'medium',
    disabled: false,
  },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'success', 'error', 'warning', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    valueLabelDisplay: { control: 'inline-radio', options: ['auto', 'on', 'off'] },
  },
  render: function Render(args) {
    const [value, setValue] = useState(5)
    return <Slider {...args} value={value} onChange={setValue} formatValue={(v) => `${v} km`} />
  },
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Range: Story = {
  render: function Render() {
    const [value, setValue] = useState<[number, number]>([10, 25])
    return (
      <Slider label="Price" min={0} max={50} value={value} onChange={setValue} formatValue={(v) => `€${v}`} thumbLabels={['from', 'to']} />
    )
  },
}

export const Marks: Story = {
  render: function Render() {
    const [step, setStep] = useState(20)
    const [hour, setHour] = useState(21)
    return (
      <div className="flex flex-col gap-6">
        <Slider label="Volume" value={step} onChange={setStep} step={10} marks valueLabelDisplay="on" />
        <Slider
          label="Starts at"
          min={18}
          max={24}
          value={hour}
          onChange={setHour}
          marks={[
            { value: 18, label: '18h' },
            { value: 20, label: '20h' },
            { value: 22, label: '22h' },
            { value: 24, label: '0h' },
          ]}
          formatValue={(v) => `${v % 24}h`}
        />
      </div>
    )
  },
}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {(['primary', 'success', 'error', 'warning', 'info'] as const).map((color, i) => (
        <Slider key={color} label={color} color={color} value={20 + i * 15} onChange={() => {}} valueLabelDisplay="off" />
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: function Render() {
    const [value, setValue] = useState(40)
    return (
      <div className="flex flex-col gap-2">
        <Slider label="Small" size="small" value={value} onChange={setValue} />
        <Slider label="Medium" value={value} onChange={setValue} />
      </div>
    )
  },
}
