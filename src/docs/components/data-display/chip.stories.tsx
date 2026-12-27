import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Chip, ToggleChip } from '../../../components/ui/chip'
import { ChipInput } from '../../../components/ui/chip-input'

const meta = {
  title: 'Components/Data display/Chip',
  component: Chip,
  subcomponents: { ToggleChip, ChipInput },
  tags: ['beta'],
  args: { children: 'Salsa', colorClassName: 'bg-red-700 text-white' },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Chip>Neutral</Chip>
      <Chip colorClassName="bg-red-700 text-white">Salsa</Chip>
      <Chip colorClassName="bg-pink-700 text-white">Bachata</Chip>
      <Chip colorClassName="bg-yellow-300 text-green-900">Forró</Chip>
      <Chip colorClassName="bg-blue-700 text-white">Swing</Chip>
      <Chip colorClassName="bg-green-800 text-white" icon="🇵🇹">
        Traditional
      </Chip>
    </div>
  ),
}

const options = [
  { name: 'Salsa', colorClassName: 'bg-red-700 text-white' },
  { name: 'Bachata', colorClassName: 'bg-pink-700 text-white' },
  { name: 'Kizomba', colorClassName: 'bg-neutral-900 text-yellow-300' },
  { name: 'Zouk', colorClassName: 'bg-fuchsia-900 text-white' },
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
        colorClassName="bg-primary text-primary-foreground"
        onClick={() => setSelected(allSelected ? [] : options.map((o) => o.name))}
      >
        ALL
      </ToggleChip>
      {options.map((option) => (
        <ToggleChip
          key={option.name}
          pressed={selected.includes(option.name)}
          colorClassName={option.colorClassName}
          onClick={() => toggle(option.name)}
        >
          {option.name}
        </ToggleChip>
      ))}
    </div>
  )
}

export const Toggle: Story = { render: () => <Filters /> }

function ClosableChips() {
  const [styles, setStyles] = useState(['Salsa', 'Bachata', 'Kizomba', 'Zouk'])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {styles.map((style) => (
          <Chip
            key={style}
            colorClassName="bg-primary text-primary-foreground"
            onClose={() => setStyles(styles.filter((s) => s !== style))}
          >
            {style}
          </Chip>
        ))}
        {styles.length === 0 && <p className="m-0 text-sm text-muted-foreground">No filters.</p>}
      </div>
      <button
        type="button"
        className="w-max cursor-pointer text-sm font-bold text-primary-ink underline"
        onClick={() => setStyles(['Salsa', 'Bachata', 'Kizomba', 'Zouk'])}
      >
        Reset
      </button>
    </div>
  )
}

export const Closable: Story = { render: () => <ClosableChips /> }

function Tags({ email = false }: { email?: boolean }) {
  const [value, setValue] = useState<string[]>(email ? ['ana@example.com'] : ['beginners', 'outdoor'])
  return email ? (
    <ChipInput
      label="Invite"
      placeholder="Type emails, comma between them"
      value={value}
      onChange={setValue}
      validate={(tag) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(tag)}
      max={5}
      helperText="Up to 5 emails; anything else is refused."
    />
  ) : (
    <ChipInput label="Chips" placeholder="Add a chip" value={value} onChange={setValue} helperText="Enter or comma adds a chip." />
  )
}

export const Editable: Story = {
  name: 'Editable chips',
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <Tags />
      <Tags email />
    </div>
  ),
}
