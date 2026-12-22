import { ArrowRightIcon, CalendarDotsIcon, FunnelIcon, GearIcon, ShareNetworkIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, buttonVariants, IconButton } from '../../../components/ui/button'

const meta = {
  title: 'Components/Inputs/Button',
  component: Button,
  tags: ['beta'],
  args: { children: 'Continue', variant: 'primary', disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'tool'] },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="tool">Tool</Button>
    </div>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>
        Next <ArrowRightIcon weight="bold" className="size-5" />
      </Button>
      <Button variant="secondary">
        <ShareNetworkIcon weight="duotone" className="size-5" /> Share
      </Button>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button disabled>Primary</Button>
      <Button variant="secondary" disabled>
        Secondary
      </Button>
    </div>
  ),
}

function ToolButtons() {
  const [open, setOpen] = useState<'calendar' | 'filters' | null>('filters')
  const toggle = (name: 'calendar' | 'filters') => setOpen((current) => (current === name ? null : name))
  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconButton
        variant="tool"
        label="Calendar"
        aria-pressed={open === 'calendar'}
        onClick={() => toggle('calendar')}
        icon={<CalendarDotsIcon weight="duotone" className="size-6" />}
      />
      <IconButton
        variant="tool"
        label="Filters"
        aria-pressed={open === 'filters'}
        onClick={() => toggle('filters')}
        icon={<FunnelIcon weight="duotone" className="size-6" />}
      />
    </div>
  )
}

/** Tool buttons turn primary while `aria-pressed` or `aria-expanded` is true. */
export const ToolPressed: Story = { render: () => <ToolButtons /> }

export const IconButtons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <IconButton label="Settings" icon={<GearIcon weight="duotone" className="size-6" />} />
      <IconButton variant="secondary" label="Share" icon={<ShareNetworkIcon weight="duotone" className="size-6" />} />
      <IconButton variant="primary" label="Next" icon={<ArrowRightIcon weight="bold" className="size-5" />} />
    </div>
  ),
}

export const LinkAsButton: Story = {
  render: () => (
    <a href="#top" className={buttonVariants({ variant: 'secondary' })}>
      Add to calendar
    </a>
  ),
}
