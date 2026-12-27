import { MapPinIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar, AvatarGroup } from '../../../components/ui/avatar'

// A small inline picture, so the stories need no network.
const photo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#c98af5"/><circle cx="40" cy="32" r="14" fill="#6d3fd9"/><rect x="16" y="52" width="48" height="30" rx="15" fill="#6d3fd9"/></svg>',
  )

const meta = {
  title: 'Components/Data display/Avatar',
  component: Avatar,
  subcomponents: { AvatarGroup },
  tags: ['beta'],
  args: { name: 'Ana Lima', size: 'medium', variant: 'circular' },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    variant: { control: 'inline-radio', options: ['circular', 'rounded', 'square'] },
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Image: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar name="Ana Lima" src={photo} />
      <Avatar name="Broken picture" src="/missing.jpg" />
    </div>
  ),
}

export const Initials: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {['Ana Lima', 'Bruno Costa', 'Carla Dias', 'Diego Rocha', 'Eva Martins', 'Kizomba Lisboa'].map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar name="Ana Lima" size="small" />
      <Avatar name="Ana Lima" />
      <Avatar name="Ana Lima" size="large" />
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar name="Rigueira Bar" variant="circular" />
      <Avatar name="Rigueira Bar" variant="rounded" />
      <Avatar name="Rigueira Bar" variant="square" />
      <Avatar name="Venue" variant="rounded">
        <MapPinIcon weight="duotone" className="size-6 text-primary-ink" />
      </Avatar>
    </div>
  ),
}

export const Group: Story = {
  render: () => (
    <AvatarGroup label="People going" max={4} total={23}>
      <Avatar name="Ana Lima" src={photo} />
      <Avatar name="Bruno Costa" />
      <Avatar name="Carla Dias" />
      <Avatar name="Diego Rocha" />
      <Avatar name="Eva Martins" />
    </AvatarGroup>
  ),
}
