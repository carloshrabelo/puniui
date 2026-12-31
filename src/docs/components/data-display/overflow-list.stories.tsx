import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chip } from '../../../components/ui/chip'
import { Link } from '../../../components/ui/link'
import { OverflowList } from '../../../components/ui/overflow-list'

const rhythms = ['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Forró', 'Semba', 'Merengue', 'Cha-cha-chá', 'Lambada', 'Tango']

const meta = {
  title: 'Components/Data display/Overflow List',
  component: OverflowList,
  tags: ['beta', 'new'],
  args: {
    label: 'Rhythms',
    children: rhythms.map((name) => <Chip key={name}>{name}</Chip>),
  },
  argTypes: { children: { control: false }, renderMore: { control: false } },
  decorators: [
    (Story) => (
      <div
        className="max-w-full min-w-28 resize-x overflow-hidden rounded-xl border-2 border-dashed border-border p-3"
        style={{ width: 360 }}
      >
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof OverflowList>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const CustomCounter: Story = {
  name: 'Your own counter',
  args: {
    renderMore: (hidden) => (
      <Link href="#rhythms" className="text-sm">
        and {hidden.length} more
      </Link>
    ),
  },
}
