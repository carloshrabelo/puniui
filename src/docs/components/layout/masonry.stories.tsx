import type { Meta, StoryObj } from '@storybook/react-vite'
import { Masonry } from '../../../components/ui/masonry'
import { events, Picture } from '../../_shared/placeholder'

const heights = [80, 140, 100, 170, 90, 130, 110, 160, 95]

const meta = {
  title: 'Components/Layout/Masonry',
  component: Masonry,
  tags: ['beta'],
  args: { columns: 3, spacing: 4 },
  argTypes: { spacing: { control: 'inline-radio', options: [0, 1, 2, 3, 4, 6] } },
  render: (args) => (
    <Masonry {...args}>
      {events.map((event, index) => (
        <div
          key={event}
          className="flex items-end rounded-2xl border-2 border-b-4 border-border bg-card p-3 text-sm font-bold"
          style={{ height: heights[index] }}
        >
          {index + 1}. {event}
        </div>
      ))}
    </Masonry>
  ),
} satisfies Meta<typeof Masonry>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Responsive: Story = { name: 'Per breakpoint', args: { columns: { base: 1, sm: 2, lg: 4 }, spacing: 3 } }

export const Pictures: Story = {
  render: () => (
    <Masonry columns={3} spacing={2}>
      {events.map((event, index) => (
        <div key={event} className="overflow-hidden rounded-xl">
          <Picture label={event} index={index} height={heights[index] + 30} />
        </div>
      ))}
    </Masonry>
  ),
}
