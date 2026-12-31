import type { Meta, StoryObj } from '@storybook/react-vite'
import { Ellipsis } from '../../../components/ui/ellipsis'
import { Link } from '../../../components/ui/link'

const meta = {
  title: 'Components/Data display/Ellipsis',
  component: Ellipsis,
  tags: ['beta', 'new'],
  args: { children: 'Lisbon Salsa Festival 2027: three nights at Casa Independente' },
  argTypes: { position: { control: 'inline-radio', options: ['end', 'middle'] } },
  decorators: [(Story) => <div className="max-w-64">{Story()}</div>],
} satisfies Meta<typeof Ellipsis>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Lines: Story = {
  name: 'Several lines',
  args: {
    lines: 2,
    children: 'Three rooms, three rhythms: salsa in the main hall, bachata upstairs and kizomba in the lounge. Doors open at nine.',
  },
}

export const Middle: Story = {
  name: 'Cut in the middle, with a copy button',
  render: () => (
    <div className="flex w-52 flex-col gap-3">
      <Ellipsis position="middle" copyable copyLabel="Copy payment id" className="font-mono">
        pay_8f3a91c27e5b4d60a1b2c3
      </Ellipsis>
      <Ellipsis position="middle" tail={8}>
        lisbon-salsa-festival-poster-final.pdf
      </Ellipsis>
      <Ellipsis position="middle" copyable copyLabel="Copy ticket code" className="font-mono">
        SALSA10
      </Ellipsis>
    </div>
  ),
}

export const InsideLink: Story = {
  name: 'Inside a link',
  render: () => (
    <Link href="#festival" className="inline-flex max-w-full">
      <Ellipsis focusable={false}>Lisbon Salsa Festival 2027: three nights at Casa Independente</Ellipsis>
    </Link>
  ),
}
