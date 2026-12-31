import type { Meta, StoryObj } from '@storybook/react-vite'
import { CalendarBlankIcon, GearIcon, MapPinIcon, PlusIcon, SignOutIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { CommandPalette } from '../../../components/ui/command-palette'
import { Kbd } from '../../../components/ui/kbd'
import { formatHotkey, useHotkey } from '../../../hooks/use-hotkey'

const meta = {
  title: 'Components/Navigation/Command Palette',
  component: CommandPalette,
  tags: ['beta', 'new'],
  args: { open: false, onClose: () => {}, commands: [], placeholder: 'Search pages and actions…' },
  argTypes: { open: { control: false }, commands: { control: false } },
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    const [last, setLast] = useState('nothing yet')
    useHotkey('mod+j', () => setOpen(true), { enableInFields: true })
    const command = (label: string, more: object) => ({ id: label, label, onSelect: () => setLast(label), ...more })
    return (
      <div className="flex flex-col items-start gap-3">
        <Button variant="secondary" endIcon={<Kbd size="small">{formatHotkey('mod+j')}</Kbd>} onClick={() => setOpen(true)}>
          Search
        </Button>
        <p className="m-0 text-sm">
          Last command: <strong>{last}</strong>
        </p>
        <CommandPalette
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          commands={[
            command('New event', { group: 'Actions', icon: <PlusIcon className="size-5" />, shortcut: 'mod+e', keywords: 'create add' }),
            command('Sign out', { group: 'Actions', icon: <SignOutIcon className="size-5" />, disabled: true }),
            command('Agenda', { group: 'Go to', icon: <CalendarBlankIcon className="size-5" />, keywords: 'calendar week' }),
            command('Map', { group: 'Go to', icon: <MapPinIcon className="size-5" />, keywords: 'venues places' }),
            command('Settings', { group: 'Go to', icon: <GearIcon className="size-5" />, keywords: 'preferences language' }),
          ]}
        />
      </div>
    )
  },
} satisfies Meta<typeof CommandPalette>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
