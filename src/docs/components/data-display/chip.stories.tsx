import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Chip, TagInput, ToggleChip } from '../../../components/ui/chip'
import { ClockIcon, UserIcon } from '../../../components/ui/icons'
import { ChipGroup, formatPrice, ValueChip } from '../../../components/ui/value-chip'

const meta = {
  title: 'Components/Data display/Chip',
  component: Chip,
  subcomponents: { ToggleChip, TagInput },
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

function ClosableChips() {
  const [styles, setStyles] = useState(['Salsa', 'Bachata', 'Kizomba', 'Zouk'])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {styles.map((style) => (
          <Chip key={style} colors="bg-primary text-primary-foreground" onClose={() => setStyles(styles.filter((s) => s !== style))}>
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
    <TagInput
      label="Invite"
      placeholder="Type emails, comma between them"
      value={value}
      onChange={setValue}
      validate={(tag) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(tag)}
      max={5}
      helperText="Up to 5 emails; anything else is refused."
    />
  ) : (
    <TagInput label="Tags" placeholder="Add a tag" value={value} onChange={setValue} helperText="Enter or comma adds a tag." />
  )
}

export const Editable: Story = {
  name: 'Editable tags',
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <Tags />
      <Tags email />
    </div>
  ),
}

const eur = (amount: number) => formatPrice(amount, { currency: 'EUR', locale: 'en-IE' })

export const ValueChips: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ChipGroup label="Prices">
        <ValueChip value={eur(5)} label="members" />
        <ValueChip value={eur(8)} label="non-members" />
        <ValueChip value={eur(0)} />
      </ChipGroup>
      <ChipGroup extras="cash only">
        <ChipGroup joined>
          <ValueChip value={eur(8)} />
          <ValueChip label="drink included" />
        </ChipGroup>
        <ValueChip value={eur(3)} label="students" />
      </ChipGroup>
      <ChipGroup>
        <ValueChip value={eur(5)} uncertain="price not confirmed" />
        <ValueChip value={eur(12.5)} label="with the class" icon={<UserIcon />} />
        <ValueChip value="90 min" label="duration" icon={<ClockIcon />} />
      </ChipGroup>
      <ChipGroup>
        <ValueChip value={eur(5)} label="members" tone="primary" />
        <ValueChip value={eur(8)} label="at the door" />
      </ChipGroup>
      <ChipGroup>
        <ValueChip value={eur(5)} label="members" layout="stacked" />
        <ValueChip value={eur(8)} label="at the door" layout="stacked" />
      </ChipGroup>
      <ChipGroup joined dashed>
        <ValueChip label="See description" />
        <ValueChip label="Ask the organizer" />
      </ChipGroup>
      <ChipGroup size="small">
        <ValueChip size="small" value={eur(5)} label="members" />
        <ValueChip size="small" value={eur(3)} label="students" />
      </ChipGroup>
    </div>
  ),
}
