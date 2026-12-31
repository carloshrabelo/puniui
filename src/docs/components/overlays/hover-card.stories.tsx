import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from '../../../components/ui/avatar'
import { HoverCard } from '../../../components/ui/hover-card'
import { Link } from '../../../components/ui/link'

const meta = {
  title: 'Components/Overlays/Hover Card',
  component: HoverCard,
  tags: ['beta', 'new'],
  args: {
    placement: 'bottom-start',
    openDelay: 400,
    closeDelay: 200,
    children: <Link href="#ana">Ana Lima</Link>,
    content: (
      <div className="flex gap-3">
        <Avatar name="Ana Lima" size="large" />
        <div className="min-w-0">
          <p className="m-0 font-bold">Ana Lima</p>
          <p className="m-0 text-sm text-muted-foreground">Teaches bachata in Lisbon since 2015.</p>
          <p className="m-0 mt-2 text-sm">
            <strong>12</strong> events this month
          </p>
        </div>
      </div>
    ),
  },
  argTypes: {
    placement: { control: 'select', options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'left', 'right'] },
    children: { control: false },
    content: { control: false },
  },
  render: (args) => (
    <p className="m-0 min-h-48">
      Beginner class with <HoverCard {...args} />, every Thursday.
    </p>
  ),
} satisfies Meta<typeof HoverCard>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
