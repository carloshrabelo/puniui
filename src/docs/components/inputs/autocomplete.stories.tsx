import { MapPinIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Autocomplete, type AutocompleteProps } from '../../../components/ui/autocomplete'

const venues = [
  'Armazém 16',
  'B.Leza',
  'Casa Independente',
  'Damas',
  'Grupo Desportivo da Mouraria',
  'Lounge Café',
  'Miradouro de Santa Catarina',
  'Musicbox',
  'Rigueira Bar',
  'Salão Brazil',
  'Sociedade Filarmónica Alunos de Apolo',
  'Titanic Sur Mer',
]

function Venue(props: Partial<AutocompleteProps>) {
  const [value, setValue] = useState<string | null>(props.value ?? null)
  return (
    <div className="flex flex-col gap-2">
      <Autocomplete label="Venue" options={venues} placeholder="Type a venue" {...props} value={value} onChange={setValue} />
      <p className="m-0 text-xs text-muted-foreground">
        Value: <code>{JSON.stringify(value)}</code>
      </p>
    </div>
  )
}

const meta = {
  title: 'Components/Inputs/Autocomplete',
  component: Autocomplete,
  tags: ['beta'],
  args: {
    label: 'Venue',
    options: venues,
    value: null,
    onChange: () => {},
    freeSolo: false,
    size: 'medium',
    disabled: false,
    error: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
  render: ({ freeSolo, size, disabled, error, helperText }) => (
    <div className="min-h-96">
      <Venue freeSolo={freeSolo} size={size} disabled={disabled} error={error} helperText={helperText} />
    </div>
  ),
} satisfies Meta<typeof Autocomplete>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const FreeSolo: Story = {
  name: 'Free text',
  render: () => (
    <div className="min-h-96">
      <Venue
        freeSolo
        helperText="Not in the list? Type the new venue."
        startAdornment={<MapPinIcon weight="duotone" className="size-5" />}
      />
    </div>
  ),
}

export const Typos: Story = {
  name: 'Accents and typos',
  render: () => (
    <div className="min-h-96">
      <Venue value={null} helperText='Try "salao", "filarmonica apolo" or "rigeira".' />
    </div>
  ),
}
