import { CalendarPlusIcon, FunnelIcon, NavigationArrowIcon, PlusIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Fab } from '../../../components/ui/fab'

const meta = {
  title: 'Components/Inputs/Floating Action Button',
  component: Fab,
  tags: ['beta'],
  args: {
    label: 'Create event',
    icon: <PlusIcon weight="bold" className="size-6" />,
    variant: 'circular',
    color: 'primary',
    size: 'medium',
  },
  argTypes: {
    icon: { control: false },
    color: { control: 'inline-radio', options: ['default', 'primary', 'success', 'error', 'warning', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    variant: { control: 'inline-radio', options: ['circular', 'extended'] },
  },
} satisfies Meta<typeof Fab>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Extended: Story = {
  args: { variant: 'extended', icon: <CalendarPlusIcon weight="duotone" className="size-6" /> },
}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 pb-1">
      <Fab label="Center on me" color="default" icon={<NavigationArrowIcon weight="duotone" className="size-6" />} />
      {(['primary', 'success', 'error', 'warning', 'info'] as const).map((color) => (
        <Fab key={color} label={color} color={color} icon={<PlusIcon weight="bold" className="size-6" />} />
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4 pb-1">
      <div className="flex items-center gap-4">
        <Fab label="Add" size="small" icon={<PlusIcon weight="bold" className="size-5" />} />
        <Fab label="Add" icon={<PlusIcon weight="bold" className="size-6" />} />
        <Fab label="Add" size="large" icon={<PlusIcon weight="bold" className="size-7" />} />
      </div>
      <div className="flex items-center gap-4">
        <Fab variant="extended" label="Add" size="small" icon={<PlusIcon weight="bold" className="size-4" />} />
        <Fab variant="extended" label="Add" icon={<PlusIcon weight="bold" className="size-5" />} />
        <Fab variant="extended" label="Add" size="large" icon={<PlusIcon weight="bold" className="size-6" />} />
      </div>
    </div>
  ),
}

export const Positioned: Story = {
  name: 'On a screen',
  render: () => (
    <div className="relative h-64 max-w-sm overflow-hidden rounded-2xl border-2 border-border bg-muted">
      <p className="m-0 p-4 text-sm text-muted-foreground">The agenda scrolls under the button.</p>
      <Fab label="Create event" icon={<PlusIcon weight="bold" className="size-6" />} className="absolute right-4 bottom-5" />
    </div>
  ),
}

export const Badge: Story = {
  render: () => (
    <div className="flex items-center gap-4 pt-2 pb-1">
      <Fab label="Filters (3 on)" badge={3} icon={<FunnelIcon weight="bold" className="size-6" />} />
      <Fab label="Filters (12 on)" badge={12} color="default" icon={<FunnelIcon weight="bold" className="size-6" />} />
    </div>
  ),
}
