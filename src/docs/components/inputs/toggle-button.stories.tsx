import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'
import { Segmented, type SegmentedOption } from '../../../components/ui/segmented'
import { ToggleGroup } from '../../../components/ui/toggle-group'

type Mode = 'light' | 'dark' | 'system'
const modes: readonly SegmentedOption<Mode>[] = [
  { value: 'light', label: 'Light', icon: <SunIcon weight="duotone" className="size-5" /> },
  { value: 'dark', label: 'Dark', icon: <MoonIcon weight="duotone" className="size-5" /> },
  { value: 'system', label: 'System', icon: <DesktopIcon weight="duotone" className="size-5" /> },
]

type When = 'all' | 'today' | 'week'
const when: readonly SegmentedOption<When>[] = [
  { value: 'all', label: 'All', primary: true },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
]

function Controlled<T extends string>(props: Omit<ComponentProps<typeof Segmented<T>>, 'onChange'>) {
  const [value, setValue] = useState(props.value)
  return <Segmented {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Inputs/Toggle Button',
  component: Segmented,
  subcomponents: { ToggleGroup },
  tags: ['beta'],
} satisfies Meta<typeof Segmented>

export default meta
type Story = StoryObj<typeof meta>

export const Segmented_: Story = {
  name: 'Segmented',
  args: { label: 'Theme', options: modes, value: 'system', onChange: () => {} },
  render: (args) => <Controlled {...args} />,
}

export const Soft: Story = {
  args: { label: 'When', options: when, value: 'today', soft: true, onChange: () => {} },
  render: (args) => <Controlled {...args} />,
}

function Checks() {
  const [selected, setSelected] = useState<string[]>(['aliases', 'duplicates'])
  return (
    <ToggleGroup
      hideLabel
      label="Check"
      options={[
        { value: 'aliases', label: 'Aliases' },
        { value: 'duplicates', label: 'Duplicates' },
        { value: 'spelling', label: 'Spelling' },
      ]}
      selected={selected}
      onChange={setSelected}
    />
  )
}

export const ToggleGroupBasic: Story = {
  name: 'Toggle group',
  args: { label: '', options: [], value: '', onChange: () => {} },
  render: () => <Checks />,
}

function WithAll() {
  const [selected, setSelected] = useState<string[]>(['missing', 'description'])
  return (
    <ToggleGroup
      label="Venue"
      allLabel="All"
      options={[
        { value: 'missing', label: 'Missing' },
        { value: 'description', label: 'In the description' },
        { value: 'unknown', label: 'Unknown' },
      ]}
      selected={selected}
      onChange={setSelected}
    />
  )
}

export const ToggleGroupWithAll: Story = {
  name: 'Toggle group with All',
  args: { label: '', options: [], value: '', onChange: () => {} },
  render: () => <WithAll />,
}

function Alternate() {
  const [selected, setSelected] = useState<string[]>(['yes'])
  return (
    <ToggleGroup
      label="Classes"
      allLabel="All"
      alternate
      animated
      options={[
        { value: 'yes', label: 'Has a class' },
        { value: 'maybe', label: 'Maybe' },
      ]}
      selected={selected}
      onChange={setSelected}
    />
  )
}

export const ToggleGroupAnimated: Story = {
  name: 'Toggle group, alternate and animated',
  args: { label: '', options: [], value: '', onChange: () => {} },
  render: () => <Alternate />,
}
