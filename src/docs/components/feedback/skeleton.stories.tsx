import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../../../components/ui/card'
import { Skeleton } from '../../../components/ui/skeleton'

const meta = {
  title: 'Components/Feedback/Skeleton',
  component: Skeleton,
  tags: ['beta'],
  args: { className: 'h-6 w-48' },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const CardPlaceholder: Story = {
  render: () => (
    <Card className="flex max-w-sm flex-col gap-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2">
        <Skeleton className="h-7 w-16 rounded-xl" />
        <Skeleton className="h-7 w-20 rounded-xl" />
      </div>
    </Card>
  ),
}
