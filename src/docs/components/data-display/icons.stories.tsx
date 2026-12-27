import { CompassIcon, HeartIcon, SneakerMoveIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentType, SVGProps } from 'react'
import { IconButton } from '../../../components/ui/button'
import * as icons from '../../../components/ui/icons'

const builtIn = Object.entries(icons) as [string, ComponentType<SVGProps<SVGSVGElement>>][]

function Gallery() {
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 p-0">
      {builtIn.map(([name, Icon]) => (
        <li key={name} className="flex flex-col items-center gap-2 rounded-2xl border-2 border-border bg-card p-3 text-center">
          <Icon className="size-7 text-foreground" />
          <code className="text-[0.6875rem] break-all text-muted-foreground">{name}</code>
        </li>
      ))}
    </ul>
  )
}

const meta = {
  title: 'Components/Data display/Icons',
  component: Gallery,
  tags: ['beta'],
} satisfies Meta<typeof Gallery>

export default meta
type Story = StoryObj<typeof meta>

export const BuiltIn: Story = { name: 'Built-in icons' }

export const Sizing: Story = {
  name: 'Size and colour',
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <icons.StarIcon className="size-4 text-warning" />
      <icons.StarIcon className="size-6 text-warning" />
      <icons.StarIcon className="size-8 text-warning" />
      <icons.CheckIcon className="size-8 text-success-ink" />
      <icons.XIcon className="size-8 text-destructive-ink" />
      <span className="inline-flex items-center gap-1 text-primary-ink">
        <icons.CalendarIcon className="size-5" />
        <span className="text-sm font-bold">Inherits the text colour</span>
      </span>
    </div>
  ),
}

export const Phosphor: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <SneakerMoveIcon weight="duotone" className="size-8 text-primary-ink" />
      <CompassIcon weight="bold" className="size-8" />
      <HeartIcon weight="fill" className="size-8 text-destructive-ink" />
      <IconButton label="Like" icon={<HeartIcon weight="duotone" className="size-6" />} />
    </div>
  ),
}
