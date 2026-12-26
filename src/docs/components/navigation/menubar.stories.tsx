import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Menubar } from '../../../components/ui/menubar'

const meta = {
  title: 'Components/Navigation/Menubar',
  component: Menubar,
  tags: ['beta'],
  args: { label: 'Editor', menus: [] },
  argTypes: { menus: { control: false } },
  render: function Render(args) {
    const [last, setLast] = useState('nothing yet')
    const [wrap, setWrap] = useState(true)
    const act = (what: string) => () => setLast(what)
    return (
      <div className="flex min-h-72 flex-col items-start gap-3">
        <Menubar
          {...args}
          menus={[
            {
              label: 'Event',
              items: [
                { label: 'New event', shortcut: '⌘N', onSelect: act('New event') },
                { label: 'Duplicate', shortcut: '⌘D', onSelect: act('Duplicate') },
                { type: 'divider' },
                { label: 'Delete', danger: true, onSelect: act('Delete') },
              ],
            },
            {
              label: 'Edit',
              items: [
                { label: 'Undo', shortcut: '⌘Z', onSelect: act('Undo') },
                { label: 'Redo', shortcut: '⇧⌘Z', onSelect: act('Redo') },
                { type: 'divider' },
                { label: 'Bold', shortcut: '⌘B', onSelect: act('Bold') },
                { label: 'Italic', shortcut: '⌘I', onSelect: act('Italic') },
              ],
            },
            {
              label: 'View',
              items: [
                { label: 'Wrap lines', checked: wrap, onSelect: () => setWrap(!wrap) },
                { label: 'Preview', onSelect: act('Preview') },
              ],
            },
          ]}
        />
        <p className="m-0 text-sm text-muted-foreground">
          Picked: <strong className="text-foreground">{last}</strong>
        </p>
      </div>
    )
  },
} satisfies Meta<typeof Menubar>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
