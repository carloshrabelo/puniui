import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TreeSelect } from '../../../../components/ui/tree-select'
import { venues } from '../../../_shared/tree-data'

function Venue({ searchable = false }: { searchable?: boolean }) {
  const [value, setValue] = useState('')
  return (
    <TreeSelect
      label="Venue"
      nodes={venues}
      placeholder="Choose a venue"
      value={value}
      onChange={setValue}
      searchable={searchable}
      defaultExpandedKeys={['lisbon']}
      helperText={value ? `Value: ${value}` : 'Cities and neighbourhoods open like folders.'}
    />
  )
}

const meta = {
  title: 'Components/Inputs/Selection/Tree Select',
  component: TreeSelect,
  tags: ['beta'],
  args: {
    label: 'Venue',
    nodes: venues,
    value: '',
    onChange: () => {},
    placeholder: 'Choose a venue',
    size: 'medium',
    disabled: false,
    error: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] }, nodes: { control: false } },
  render: () => (
    <div className="min-h-96">
      <Venue />
    </div>
  ),
} satisfies Meta<typeof TreeSelect>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Searchable: Story = {
  name: 'Search',
  render: () => (
    <div className="min-h-96">
      <Venue searchable />
    </div>
  ),
}

function Venues({ checkable = false }: { checkable?: boolean }) {
  const [value, setValue] = useState<string[]>(checkable ? ['mouraria', 'damas', 'musicbox'] : ['damas'])
  return (
    <TreeSelect
      multiple
      checkable={checkable}
      label={checkable ? 'Venues to follow' : 'Venues'}
      nodes={venues}
      placeholder="Choose venues"
      value={value}
      onChange={setValue}
      searchable
      maxTagCount={3}
      defaultExpandedKeys={['lisbon']}
      helperText={`Value: ${value.join(', ') || 'none'}`}
    />
  )
}

export const Multiple: Story = {
  name: 'Multiple and checkable',
  render: () => (
    <div className="flex min-h-[28rem] flex-wrap items-start gap-6">
      <Venues />
      <Venues checkable />
    </div>
  ),
}
