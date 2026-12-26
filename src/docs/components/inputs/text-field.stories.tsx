import { EyeIcon, EyeSlashIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { IconButton } from '../../../components/ui/button'
import { TextField } from '../../../components/ui/text-field'

const meta = {
  title: 'Components/Inputs/Text Field',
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
  render: function Render() {
    const [visible, setVisible] = useState(false)
    return (
      <div className="flex flex-col gap-4">
        <TextField label="Search" hideLabel placeholder="Search events" startAdornment={<MagnifyingGlassIcon className="size-5" />} />
        <TextField label="Price" inputMode="decimal" defaultValue="12" startAdornment="€" endAdornment="per person" />
        <TextField
          label="Password"
          type={visible ? 'text' : 'password'}
          defaultValue="bachata"
          endAdornment={
            <IconButton
              size="small"
              edge="end"
              label={visible ? 'Hide password' : 'Show password'}
              icon={visible ? <EyeSlashIcon className="size-5" /> : <EyeIcon className="size-5" />}
              onClick={() => setVisible(!visible)}
              className="size-8"
            />
          }
        />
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

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Salsa night' } }
