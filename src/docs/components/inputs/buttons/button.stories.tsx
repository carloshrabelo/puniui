import {
  ArrowRightIcon,
  CalendarDotsIcon,
  FloppyDiskIcon,
  FunnelIcon,
  GearIcon,
  ShareNetworkIcon,
  TrashIcon,
  XIcon,
} from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, IconButton } from '../../../../components/ui/button'

const colors = ['primary', 'success', 'error', 'warning', 'info'] as const
const variants = ['primary', 'secondary', 'ghost', 'tool'] as const

const meta = {
  title: 'Components/Inputs/Buttons/Button',
  component: Button,
  subcomponents: { IconButton },
  tags: ['beta'],
  args: {
    children: 'Continue',
    variant: 'primary',
    size: 'medium',
    disabled: false,
    loading: false,
    fullWidth: false,
    disableElevation: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    color: { control: 'select', options: [undefined, ...colors] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    loadingPosition: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    fullWidth: { control: 'boolean' },
    disableElevation: { control: 'boolean' },
    startIcon: { control: false },
    endIcon: { control: false },
    loadingIndicator: { control: false },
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

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-4">
          {colors.map((color) => (
            <Button key={color} variant={variant} color={color}>
              {color}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-4">
          <Button variant={variant} size="small">
            Small
          </Button>
          <Button variant={variant} size="medium">
            Medium
          </Button>
          <Button variant={variant} size="large">
            Large
          </Button>
        </div>
      ))}
    </div>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button color="error" startIcon={<TrashIcon weight="duotone" className="size-5" />}>
        Delete
      </Button>
      <Button endIcon={<ArrowRightIcon weight="bold" className="size-5" />}>Next</Button>
      <Button variant="secondary" startIcon={<ShareNetworkIcon weight="duotone" className="size-5" />}>
        Share
      </Button>
    </div>
  ),
}

function LoadingExample() {
  const [loading, setLoading] = useState(true)
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Button loading={loading}>Submit</Button>
        <Button loading={loading} loadingPosition="start" startIcon={<FloppyDiskIcon weight="duotone" className="size-5" />}>
          Save
        </Button>
        <Button loading={loading} loadingPosition="end" variant="secondary" endIcon={<ArrowRightIcon weight="bold" className="size-5" />}>
          Send
        </Button>
        <Button loading={loading} variant="ghost" loadingIndicator="Loading…">
          Fetch data
        </Button>
      </div>
      <Button variant="tool" size="small" aria-pressed={loading} onClick={() => setLoading(!loading)}>
        Loading
      </Button>
    </div>
  )
}

export const Loading: Story = { render: () => <LoadingExample /> }

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button disabled>Primary</Button>
      <Button variant="secondary" disabled>
        Secondary
      </Button>
      <Button href="#top" disabled>
        Link
      </Button>
    </div>
  ),
}

export const FullWidth: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      <Button fullWidth>Show events</Button>
      <Button fullWidth variant="secondary">
        Clear filters
      </Button>
    </div>
  ),
}

export const DisableElevation: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button disableElevation>Flat primary</Button>
      <Button disableElevation variant="secondary">
        Flat secondary
      </Button>
    </div>
  ),
}

/** With `href`, the button renders an `<a>`. */
export const Link: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button href="#top" variant="secondary">
        Add to calendar
      </Button>
      <Button href="https://ui.shadcn.com" target="_blank" rel="noreferrer" variant="ghost" color="info">
        Open shadcn/ui
      </Button>
    </div>
  ),
}

export const IconButtons: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <IconButton label="Settings" icon={<GearIcon weight="duotone" className="size-6" />} />
        <IconButton variant="secondary" label="Share" icon={<ShareNetworkIcon weight="duotone" className="size-6" />} />
        <IconButton variant="primary" label="Next" icon={<ArrowRightIcon weight="bold" className="size-5" />} />
        <IconButton variant="primary" color="error" label="Delete" icon={<TrashIcon weight="duotone" className="size-5" />} />
        <IconButton variant="primary" label="Saving" loading icon={<FloppyDiskIcon weight="duotone" className="size-5" />} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <IconButton size="small" variant="secondary" label="Small" icon={<GearIcon weight="duotone" className="size-4" />} />
        <IconButton size="medium" variant="secondary" label="Medium" icon={<GearIcon weight="duotone" className="size-5" />} />
        <IconButton size="large" variant="secondary" label="Large" icon={<GearIcon weight="duotone" className="size-7" />} />
      </div>
      <div className="flex w-72 max-w-full items-center justify-between rounded-2xl border-2 border-b-4 border-border bg-card px-4 py-2">
        <span>Edge: end</span>
        <IconButton edge="end" label="Close" icon={<XIcon weight="bold" className="size-5" />} />
      </div>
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

/** Tool buttons take their colour while `aria-pressed` or `aria-expanded` is true. */
export const ToolPressed: Story = { render: () => <ToolButtons /> }
