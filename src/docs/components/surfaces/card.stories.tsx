import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Chip } from '../../../components/ui/chip'

const meta = {
  title: 'Components/Surfaces/Card',
  component: Card,
  tags: ['beta'],
  args: { variant: 'card', as: 'article' },
  argTypes: { variant: { control: 'inline-radio', options: ['card', 'panel'] } },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <Card {...args} className="flex max-w-sm flex-col gap-3">
      <h3 className="m-0 text-xl font-semibold">Salsa social night</h3>
      <p className="m-0 text-sm text-muted-foreground">Friday, 21:00 · Lisbon</p>
      <div className="flex gap-2">
        <Chip colors="bg-red-700 text-white">Salsa</Chip>
        <Chip>Free</Chip>
      </div>
    </Card>
  ),
}

export const Panel: Story = {
  render: () => (
    <Card variant="panel" className="flex max-w-xs flex-col gap-3">
      <h3 className="m-0 text-lg font-semibold">Filters</h3>
      <p className="m-0 text-sm text-muted-foreground">Panels float over the content, so they keep a soft shadow.</p>
      <Button>Show events</Button>
    </Card>
  ),
}
