import { HouseIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Breadcrumbs } from '../../../components/ui/breadcrumbs'

const path = [
  { label: 'Home', href: '#home' },
  { label: 'Lisbon', href: '#lisbon' },
  { label: 'Venues', href: '#venues' },
  { label: 'Armazém 16' },
]

const meta = {
  title: 'Components/Navigation/Breadcrumbs',
  component: Breadcrumbs,
  tags: ['beta'],
  args: { items: path },
  argTypes: { separator: { control: false }, renderLink: { control: false } },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithIcon: Story = {
  name: 'With an icon',
  args: { items: [{ ...path[0], icon: <HouseIcon weight="duotone" className="size-4" /> }, ...path.slice(1)] },
}

export const Separator: Story = { name: 'Custom separator', args: { separator: '/' } }

export const Collapsed: Story = {
  args: {
    maxItems: 4,
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Portugal', href: '#pt' },
      { label: 'Lisbon', href: '#lisbon' },
      { label: 'Alfama', href: '#alfama' },
      { label: 'Venues', href: '#venues' },
      { label: 'Grupo Desportivo da Mouraria' },
    ],
  },
}
