import { CalendarPlusIcon, CrosshairIcon, FunnelIcon, MinusIcon, NavigationArrowIcon, PlusIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef } from 'react'
import { Fab, FabGroup, ScrollTopFab } from '../../../../components/ui/fab'
import { FabBar } from '../../../../components/ui/fab-bar'

const meta = {
  title: 'Components/Inputs/Buttons/Floating Action Button',
  component: Fab,
  subcomponents: { FabGroup, ScrollTopFab, FabBar },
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
      <div className="flex flex-wrap items-center gap-4">
        <Fab label="Add" size="small" icon={<PlusIcon weight="bold" className="size-5" />} />
        <Fab label="Add" icon={<PlusIcon weight="bold" className="size-6" />} />
        <Fab label="Add" size="large" icon={<PlusIcon weight="bold" className="size-7" />} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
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
      <Fab label="Filters" badge={3} badgeLabel="3 on" icon={<FunnelIcon weight="bold" className="size-6" />} />
      <Fab label="Filters" badge={12} badgeLabel="12 on" color="default" icon={<FunnelIcon weight="bold" className="size-6" />} />
    </div>
  ),
}

export const Group: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-10">
      <FabGroup label="Map">
        <Fab label="Zoom in" color="default" size="small" icon={<PlusIcon weight="bold" className="size-5" />} />
        <Fab label="Zoom out" color="default" size="small" icon={<MinusIcon weight="bold" className="size-5" />} />
        <Fab label="Center on me" size="small" icon={<CrosshairIcon weight="bold" className="size-5" />} />
      </FabGroup>
      <FabGroup label="Zoom" variant="joined">
        <Fab label="Zoom in" color="default" size="small" icon={<PlusIcon weight="bold" className="size-5" />} />
        <Fab label="Zoom out" color="default" size="small" icon={<MinusIcon weight="bold" className="size-5" />} />
      </FabGroup>
      <FabGroup label="Zoom" variant="joined" orientation="horizontal">
        <Fab label="Zoom out" color="default" size="small" icon={<MinusIcon weight="bold" className="size-5" />} />
        <Fab label="Zoom in" color="default" size="small" icon={<PlusIcon weight="bold" className="size-5" />} />
      </FabGroup>
    </div>
  ),
}

export const BackToTop: Story = {
  name: 'Back to top',
  render: function Render() {
    const scroller = useRef<HTMLDivElement>(null)
    return (
      <div className="relative">
        <div
          ref={scroller}
          tabIndex={0}
          role="region"
          aria-label="Event list"
          className="h-72 overflow-y-auto rounded-2xl border-2 border-border bg-card p-4"
        >
          {Array.from({ length: 30 }, (_, index) => (
            <p key={index} className="m-0 py-2 text-sm">
              Event {index + 1}: social dance at 22:00
            </p>
          ))}
        </div>
        <ScrollTopFab target={scroller} visibilityHeight={150} className="absolute right-4 bottom-4" />
      </div>
    )
  },
}
