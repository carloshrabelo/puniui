import type { Meta, StoryObj } from '@storybook/react-vite'
import { Paper } from '../../../components/ui/paper'

const meta = {
  title: 'Components/Surfaces/Paper',
  component: Paper,
  tags: ['beta'],
  args: { variant: 'outlined', elevation: 1, square: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outlined', 'elevation'] },
    elevation: { control: 'inline-radio', options: [0, 1, 2, 3] },
  },
  render: (args) => (
    <Paper {...args} className="flex size-32 items-center justify-center text-sm font-bold">
      Paper
    </Paper>
  ),
} satisfies Meta<typeof Paper>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Elevation: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 p-2">
      {([0, 1, 2, 3] as const).map((elevation) => (
        <Paper
          key={elevation}
          variant="elevation"
          elevation={elevation}
          className="flex size-28 items-center justify-center text-sm font-bold"
        >
          elevation={elevation}
        </Paper>
      ))}
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-6 p-2">
      <Paper className="flex size-28 items-center justify-center text-sm font-bold">outlined</Paper>
      <Paper variant="elevation" elevation={2} className="flex size-28 items-center justify-center text-sm font-bold">
        elevation
      </Paper>
      <Paper square className="flex size-28 items-center justify-center text-sm font-bold">
        square
      </Paper>
    </div>
  ),
}
