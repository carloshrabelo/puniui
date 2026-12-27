import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Cascader, type CascaderOption, type CascaderProps } from '../../../../components/ui/cascader'

const places: CascaderOption[] = [
  {
    value: 'pt',
    label: 'Portugal',
    children: [
      {
        value: 'lisbon',
        label: 'Lisbon',
        children: [
          { value: 'alfama', label: 'Alfama' },
          { value: 'bairro-alto', label: 'Bairro Alto' },
          { value: 'cais', label: 'Cais do Sodré' },
          { value: 'graca', label: 'Graça' },
        ],
      },
      {
        value: 'porto',
        label: 'Porto',
        children: [
          { value: 'baixa', label: 'Baixa' },
          { value: 'ribeira', label: 'Ribeira' },
        ],
      },
      { value: 'faro', label: 'Faro', disabled: true },
    ],
  },
  {
    value: 'es',
    label: 'Spain',
    children: [
      {
        value: 'madrid',
        label: 'Madrid',
        children: [
          { value: 'lavapies', label: 'Lavapiés' },
          { value: 'malasana', label: 'Malasaña' },
        ],
      },
      { value: 'seville', label: 'Seville', children: [{ value: 'triana', label: 'Triana' }] },
    ],
  },
]

function Place(props: Partial<CascaderProps>) {
  const [value, setValue] = useState<string[]>(props.value ? [...props.value] : [])
  return (
    <Cascader
      label="Neighbourhood"
      options={places}
      placeholder="Country / city / neighbourhood"
      {...props}
      value={value}
      onChange={setValue}
      helperText={props.helperText ?? `Value: ${JSON.stringify(value)}`}
    />
  )
}

const meta = {
  title: 'Components/Inputs/Selection/Cascader',
  component: Cascader,
  tags: ['beta'],
  args: {
    label: 'Neighbourhood',
    options: places,
    value: [],
    onChange: () => {},
    expandTrigger: 'click',
    changeOnSelect: false,
    searchable: false,
    size: 'medium',
    disabled: false,
    error: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    expandTrigger: { control: 'inline-radio', options: ['click', 'hover'] },
    options: { control: false },
  },
  render: ({ expandTrigger, changeOnSelect, searchable, size, disabled, error }) => (
    <div className="min-h-96">
      <Place
        expandTrigger={expandTrigger}
        changeOnSelect={changeOnSelect}
        searchable={searchable}
        size={size}
        disabled={disabled}
        error={error}
      />
    </div>
  ),
} satisfies Meta<typeof Cascader>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Hover: Story = {
  name: 'Open on hover',
  render: () => (
    <div className="min-h-96">
      <Place expandTrigger="hover" value={['pt', 'lisbon', 'alfama']} />
    </div>
  ),
}

export const ChangeOnSelect: Story = {
  name: 'Any level',
  render: () => (
    <div className="min-h-96">
      <Place changeOnSelect label="Area" helperText="A country or a city can be chosen too." />
    </div>
  ),
}

export const Searchable: Story = {
  name: 'Search',
  render: () => (
    <div className="min-h-96">
      <Place searchable helperText='Try "lisbon", "triana" or "porto baixa".' />
    </div>
  ),
}
