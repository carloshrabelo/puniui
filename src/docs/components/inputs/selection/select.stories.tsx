import { MapPinIcon, MoonStarsIcon, SunHorizonIcon, SunIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Select, type SingleSelectProps } from '../../../../components/ui/select'

const cities = [
  { value: 'lisbon', label: 'Lisbon' },
  { value: 'porto', label: 'Porto' },
  { value: 'coimbra', label: 'Coimbra' },
  { value: 'faro', label: 'Faro' },
  { value: 'braga', label: 'Braga (soon)', disabled: true },
]

function City(props: Partial<SingleSelectProps<string>>) {
  const [value, setValue] = useState(props.value ?? '')
  return <Select label="City" options={cities} placeholder="Choose a city" {...props} value={value} onChange={setValue} />
}

const meta = {
  title: 'Components/Inputs/Selection/Select',
  component: Select,
  tags: ['beta'],
  args: {
    label: 'City',
    options: cities,
    value: '',
    onChange: () => {},
    placeholder: 'Choose a city',
    size: 'medium',
    error: false,
    disabled: false,
  },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
  render: ({ label, placeholder, size, error, disabled, helperText, required }) => (
    <div className="min-h-80">
      <City
        label={label}
        placeholder={placeholder}
        size={size}
        error={error}
        disabled={disabled}
        helperText={helperText}
        required={required}
      />
    </div>
  ),
} satisfies Meta<typeof Select<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithAdornment: Story = {
  render: () => <City value="lisbon" startAdornment={<MapPinIcon weight="duotone" className="size-5 text-primary-ink" />} />,
}

export const HelperAndError: Story = {
  name: 'Helper text and errors',
  render: () => (
    <div className="flex flex-col gap-4">
      <City helperText="Events near you come first." value="porto" />
      <City required error helperText="Choose a city." />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <City label="Small" size="small" value="faro" />
      <City label="Medium" value="faro" />
    </div>
  ),
}

const times = [
  { value: 'morning', label: 'Morning', icon: <SunHorizonIcon weight="duotone" className="size-5" /> },
  { value: 'afternoon', label: 'Afternoon', icon: <SunIcon weight="duotone" className="size-5" /> },
  { value: 'night', label: 'Night', icon: <MoonStarsIcon weight="duotone" className="size-5" /> },
]

export const WithIcons: Story = {
  name: 'Options with icons',
  render: () => (
    <div className="min-h-64">
      <City label="Time of day" options={times} placeholder="Any time" value="night" />
    </div>
  ),
}

export const Native: Story = {
  render: () => <City native value="porto" helperText="The browser's own select." />,
}

const styles = [
  'Bachata',
  'Bachata Sensual',
  'Blues',
  'Bolero',
  'Cha-cha-chá',
  'Cumbia',
  'Forró',
  'Kizomba',
  'Kuduro',
  'Lindy Hop',
  'Mambo',
  'Merengue',
  'Rueda de Casino',
  'Salsa Cubana',
  'Salsa On2',
  'Samba de Gafieira',
  'Semba',
  'Tango',
  'Urban Kiz',
  'West Coast Swing',
  'Zouk',
].map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }))

export const Searchable: Story = {
  name: 'Search',
  render: () => (
    <div className="min-h-96">
      <City
        label="Dance style"
        options={styles}
        placeholder="Choose a style"
        helperText={`${styles.length} styles: the list has a search field.`}
      />
    </div>
  ),
}

function Styles({ maxTagCount }: { maxTagCount?: number }) {
  const [value, setValue] = useState<string[]>(['salsa-cubana', 'kizomba'])
  return (
    <Select
      multiple
      label="Dance styles"
      options={styles}
      placeholder="Choose styles"
      value={value}
      onChange={setValue}
      maxTagCount={maxTagCount}
      helperText={`${value.length} chosen`}
      name="styles"
    />
  )
}

export const Multiple: Story = {
  render: () => (
    <div className="flex min-h-96 flex-wrap items-start gap-6">
      <Styles />
      <Styles maxTagCount={2} />
    </div>
  ),
}
