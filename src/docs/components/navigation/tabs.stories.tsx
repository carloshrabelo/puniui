import { CalendarIcon, ChatsTeardropIcon, MapPinIcon, UsersIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { type TabItem, Tabs } from '../../../components/ui/tabs'

type View = 'about' | 'schedule' | 'venue' | 'people'

const panel = (text: string) => <p className="m-0 text-sm text-muted-foreground">{text}</p>

const tabs: TabItem<View>[] = [
  { value: 'about', label: 'About', content: panel('A relaxed bachata social with a beginner class at 21h.') },
  { value: 'schedule', label: 'Schedule', content: panel('21h class · 22h social · 2h close.') },
  { value: 'venue', label: 'Venue', content: panel('Armazém 16, by the river.') },
  { value: 'people', label: 'People', content: panel('Organized by Lisbon Dance.'), disabled: true },
]

const meta = {
  title: 'Components/Navigation/Tabs',
  component: Tabs<View>,
  tags: ['beta'],
  args: { label: 'Event', tabs, value: 'about', onChange: () => {}, variant: 'underline', fullWidth: false, activation: 'automatic' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['underline', 'segmented'] },
    activation: { control: 'inline-radio', options: ['automatic', 'manual'] },
    tabs: { control: false },
    value: { control: false },
  },
  render: function Render(args) {
    const [value, setValue] = useState<View>('about')
    return <Tabs {...args} value={value} onChange={setValue} className="max-w-xl" />
  },
} satisfies Meta<typeof Tabs<View>>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Segmented: Story = { args: { variant: 'segmented' } }

export const Icons: Story = {
  args: {
    tabs: [
      { ...tabs[0], icon: <CalendarIcon weight="duotone" className="size-5" /> },
      { ...tabs[1], icon: <ChatsTeardropIcon weight="duotone" className="size-5" /> },
      { ...tabs[2], icon: <MapPinIcon weight="duotone" className="size-5" /> },
      { ...tabs[3], icon: <UsersIcon weight="duotone" className="size-5" />, disabled: false },
    ],
  },
}

export const FullWidth: Story = { args: { fullWidth: true } }

export const Scrollable: Story = {
  name: 'Many tabs',
  render: function Render() {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ]
    const [value, setValue] = useState('March')
    return (
      <Tabs
        label="Month"
        value={value}
        onChange={setValue}
        tabs={months.map((month) => ({ value: month, label: month, content: panel(`Events in ${month}.`) }))}
        className="max-w-md"
      />
    )
  },
}
