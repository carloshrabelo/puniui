import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TextField } from '../../../../components/ui/text-field'

const meta = {
  title: 'Components/Inputs/Text & numbers/Text Field',
  component: TextField,
  tags: ['beta'],
  args: { label: 'Event name', placeholder: 'Salsa night', helperText: '', error: false, required: false, disabled: false, size: 'medium' },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const HelperAndError: Story = {
  name: 'Helper text and errors',
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField label="Organizer" helperText="As it appears on the poster." defaultValue="Lisbon Dance" />
      <TextField label="Email" required error helperText="Enter an email like name@example.com." defaultValue="lisbon@" />
    </div>
  ),
}

export const Adornments: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField label="Search" hideLabel placeholder="Search events" startAdornment={<MagnifyingGlassIcon className="size-5" />} />
      <TextField label="Price" inputMode="decimal" defaultValue="12" startAdornment="€" endAdornment="per person" />
    </div>
  ),
}

export const Password: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField label="Password" type="password" autoComplete="current-password" defaultValue="bachata" />
      <TextField label="PIN" type="password" inputMode="numeric" passwordToggle={false} defaultValue="1234" />
    </div>
  ),
}

export const Search: Story = {
  render: function Render() {
    const [searched, setSearched] = useState('nothing yet')
    return (
      <div className="flex flex-col gap-3">
        <TextField label="Search events" hideLabel placeholder="Search events" onSearch={(value) => setSearched(value || '(empty)')} />
        <p className="m-0 text-sm text-muted-foreground">
          Searched: <strong className="text-foreground">{searched}</strong>
        </p>
      </div>
    )
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField label="Small" size="small" defaultValue="Kizomba" />
      <TextField label="Medium" defaultValue="Kizomba" />
    </div>
  ),
}

export const Multiline: Story = {
  render: () => <TextField multiline rows={4} label="Description" placeholder="What happens at the event?" fullWidth />,
}

export const Growing: Story = {
  name: 'Grows with the text',
  render: function Render() {
    const [text, setText] = useState('Salsa and bachata night.\nBeginner class at 21h, social from 22h.')
    return (
      <div className="flex flex-col gap-4">
        <TextField
          multiline
          minRows={2}
          maxRows={6}
          label="Description"
          value={text}
          onChange={(event) => setText(event.target.value)}
          fullWidth
        />
        <TextField multiline minRows={1} label="Note" placeholder="One line to start" fullWidth />
      </div>
    )
  },
}

export const Count: Story = {
  name: 'Character count',
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField label="Title" showCount maxLength={40} defaultValue="Salsa night" helperText="Shown on the poster." />
      <TextField multiline label="Description" showCount maxLength={200} fullWidth />
      <TextField label="Nickname" showCount />
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Salsa night' } }

export const FloatingLabels: Story = {
  name: 'Floating labels',
  render: () => (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <TextField floatingLabel label="Event name" placeholder="Salsa night" />
      <TextField floatingLabel label="Venue" defaultValue="Rigueira Bar" />
      <TextField floatingLabel label="Price" type="number" startAdornment="€" defaultValue="8" />
      <TextField floatingLabel label="Email" required error helperText="Enter an email like name@example.com." defaultValue="lisbon@" />
      <TextField floatingLabel label="Organizer" size="small" />
      <TextField floatingLabel label="Door code" disabled defaultValue="4512" />
      <TextField floatingLabel multiline label="Description" fullWidth className="sm:col-span-2" />
    </div>
  ),
}

function MaskedFields() {
  const [phone, setPhone] = useState({ raw: '', formatted: '' })
  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="Phone (Brazil)"
        mask={(raw) => (raw.length > 10 ? '(99) 99999-9999' : '(99) 9999-99999')}
        placeholder="(11) 91234-5678"
        onValueChange={(raw, formatted) => setPhone({ raw, formatted })}
        helperText={phone.raw ? `Raw: ${phone.raw}` : 'Ten or eleven digits.'}
      />
      <TextField label="Date" mask="99/99/9999" placeholder="dd/mm/yyyy" />
      <TextField label="Plate" mask="AAA-9999" placeholder="ABC-1234" helperText="Three letters and four digits." />
    </div>
  )
}

export const Masks: Story = { render: () => <MaskedFields /> }
