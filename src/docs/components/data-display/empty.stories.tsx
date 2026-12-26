import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Empty } from '../../../components/ui/empty'
import { MagnifyingGlassIcon } from '../../../components/ui/icons'

const meta = {
  title: 'Components/Data display/Empty',
  component: Empty,
  tags: ['beta'],
  args: { image: 'default', description: 'No events this week', size: 'medium' },
  argTypes: {
    image: { control: 'inline-radio', options: ['default', 'simple'] },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
    description: { control: 'text' },
    children: { control: false },
  },
} satisfies Meta<typeof Empty>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithAction: Story = {
  name: 'With an action',
  render: () => (
    <Card className="max-w-sm">
      <Empty description="You are not going to any event yet.">
        <Button>Find events</Button>
      </Empty>
    </Card>
  ),
}

export const Simple: Story = {
  render: () => (
    <div className="grid max-w-xl gap-4 sm:grid-cols-2">
      <Card variant="outlined">
        <Empty image="simple" description="No venues match" />
      </Card>
      <Card variant="outlined">
        <Empty
          image={<MagnifyingGlassIcon className="size-10 text-muted-foreground" />}
          size="small"
          description={
            <>
              Nothing for <strong className="text-foreground">“tangoo”</strong>. Check the spelling.
            </>
          }
        />
      </Card>
    </div>
  ),
}
