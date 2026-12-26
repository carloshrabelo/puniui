import { CopyIcon, DotsThreeVerticalIcon, FloppyDiskIcon, PencilSimpleIcon, ShareNetworkIcon, TrashIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Menu, type MenuAction } from '../../../components/ui/menu'
import { SplitButton } from '../../../components/ui/split-button'

const icon = 'size-5'

const meta = {
  title: 'Components/Navigation/Menu',
  component: Menu,
  subcomponents: { SplitButton },
  tags: ['beta'],
  args: { label: 'Actions', items: [], variant: 'secondary', align: 'start' },
  argTypes: {
    items: { control: false },
    icon: { control: false },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'tool'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
  },
  render: function Render(args) {
    const [last, setLast] = useState('nothing yet')
    const items: MenuAction[] = [
      { label: 'Edit', icon: <PencilSimpleIcon weight="bold" className={icon} />, shortcut: 'E', onSelect: () => setLast('Edit') },
      { label: 'Duplicate', icon: <CopyIcon weight="bold" className={icon} />, shortcut: '⌘D', onSelect: () => setLast('Duplicate') },
      { label: 'Share', icon: <ShareNetworkIcon weight="bold" className={icon} />, disabled: true },
      { type: 'divider' },
      { label: 'Delete', icon: <TrashIcon weight="bold" className={icon} />, danger: true, onSelect: () => setLast('Delete') },
    ]
    return (
      <div className="flex min-h-72 flex-col items-start gap-3">
        <Menu {...args} items={items} />
        <p className="m-0 text-sm text-muted-foreground">
          Picked: <strong className="text-foreground">{last}</strong>
        </p>
      </div>
    )
  },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const IconOnly: Story = {
  name: 'Icon button',
  args: { label: 'More actions', iconOnly: true, icon: <DotsThreeVerticalIcon weight="bold" className="size-6" />, align: 'start' },
}

export const Checkable: Story = {
  name: 'Check items',
  render: function Render() {
    const [shown, setShown] = useState({ distance: true, price: true, organizer: false })
    const toggle = (key: keyof typeof shown) => setShown({ ...shown, [key]: !shown[key] })
    return (
      <div className="min-h-64">
        <Menu
          label="Show"
          variant="tool"
          items={[
            { label: 'Distance', checked: shown.distance, onSelect: () => toggle('distance') },
            { label: 'Price', checked: shown.price, onSelect: () => toggle('price') },
            { label: 'Organizer', checked: shown.organizer, onSelect: () => toggle('organizer') },
          ]}
        />
      </div>
    )
  },
}

export const Split: Story = {
  name: 'Split button',
  render: function Render() {
    const [last, setLast] = useState('nothing yet')
    return (
      <div className="flex min-h-56 flex-col items-start gap-3">
        <div className="flex flex-wrap gap-4">
          <SplitButton
            label="Publish"
            onClick={() => setLast('Publish')}
            items={[
              { label: 'Schedule', onSelect: () => setLast('Schedule') },
              { label: 'Save as draft', onSelect: () => setLast('Save as draft') },
            ]}
          />
          <SplitButton
            label="Save"
            variant="secondary"
            size="small"
            icon={<FloppyDiskIcon weight="bold" className="size-4" />}
            onClick={() => setLast('Save')}
            items={[{ label: 'Save a copy', onSelect: () => setLast('Save a copy') }]}
          />
        </div>
        <p className="m-0 text-sm text-muted-foreground">
          Picked: <strong className="text-foreground">{last}</strong>
        </p>
      </div>
    )
  },
}
