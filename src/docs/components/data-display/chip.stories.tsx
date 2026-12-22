import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Chip, ToggleChip } from '../../../components/ui/chip'

const meta = {
  title: 'Components/Data display/Chip',
  component: Chip,
  tags: ['beta'],
  args: { children: 'Salsa', colors: 'bg-red-700 text-white' },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip>Neutral</Chip>
      <Chip colors="bg-red-700 text-white">Salsa</Chip>
      <Chip colors="bg-pink-700 text-white">Bachata</Chip>
      <Chip colors="bg-yellow-300 text-green-900">Forró</Chip>
      <Chip colors="bg-blue-700 text-white">Swing</Chip>
      <Chip colors="bg-green-800 text-white" icon="🇵🇹">
        Traditional
      </Chip>
    </div>
  ),
}

const options = [
  { name: 'Salsa', colors: 'bg-red-700 text-white' },
  { name: 'Bachata', colors: 'bg-pink-700 text-white' },
  { name: 'Kizomba', colors: 'bg-neutral-900 text-yellow-300' },
  { name: 'Zouk', colors: 'bg-fuchsia-900 text-white' },
]

function Filters() {
  const [selected, setSelected] = useState<string[]>(['Salsa'])
  const toggle = (name: string) =>
    setSelected((current) => (current.includes(name) ? current.filter((n) => n !== name) : [...current, name]))
  const allSelected = selected.length === options.length
  return (
    <div className="flex flex-wrap gap-2">
      <ToggleChip
        variant="group"
        pressed={allSelected}
        colors="bg-primary text-primary-foreground"
        onClick={() => setSelected(allSelected ? [] : options.map((o) => o.name))}
      >
        ALL
      </ToggleChip>
      {options.map((option) => (
        <ToggleChip key={option.name} pressed={selected.includes(option.name)} colors={option.colors} onClick={() => toggle(option.name)}>
          {option.name}
        </ToggleChip>
      ))}
    </div>
  )
}

export const Toggle: Story = { render: () => <Filters /> }
