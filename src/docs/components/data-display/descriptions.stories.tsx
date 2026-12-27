import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { Chip } from '../../../components/ui/chip'
import { type DescriptionItem, Descriptions } from '../../../components/ui/descriptions'

const items: DescriptionItem[] = [
  { label: 'Event', children: 'Salsa night' },
  { label: 'Venue', children: 'Miradouro de Santa Catarina' },
  { label: 'Date', children: 'Saturday, 9 January' },
  { label: 'Time', children: '21:00 – 02:00' },
  { label: 'Price', children: 'Free' },
  { label: 'Style', children: <Chip colorClassName="bg-red-700 text-white">Salsa</Chip> },
  {
    label: 'About',
    span: 'all',
    children:
      'A relaxed social on the viewpoint, with a beginner class at 21:00 and open dancing until late. Bring water and comfortable shoes.',
  },
]

const meta = {
  title: 'Components/Data display/Descriptions',
  component: Descriptions,
  tags: ['beta'],
  args: { items, title: 'Event details', bordered: false, layout: 'horizontal', size: 'medium' },
  argTypes: {
    layout: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    items: { control: false },
    extra: { control: false },
    title: { control: 'text' },
  },
} satisfies Meta<typeof Descriptions>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Bordered: Story = {
  args: {
    bordered: true,
    extra: (
      <Button size="small" variant="secondary">
        Edit
      </Button>
    ),
  },
}

export const Vertical: Story = {
  args: { layout: 'vertical', bordered: true, column: { base: 1, sm: 2, lg: 4 }, title: undefined },
}

export const Columns: Story = {
  args: { column: 2, size: 'small', title: 'Two columns, small' },
}
