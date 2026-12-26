import type { Meta, StoryObj } from '@storybook/react-vite'
import { Stack } from '../../../components/ui/stack'

const Item = ({ children }: { children: string }) => (
  <div className="rounded-xl border-2 border-border bg-card px-4 py-2 text-sm font-bold">{children}</div>
)

const meta = {
  title: 'Components/Layout/Stack',
  component: Stack,
  tags: ['beta'],
  args: { direction: 'column', spacing: 2, wrap: false },
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row', 'column-reverse', 'row-reverse'] },
    spacing: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12] },
    alignItems: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'stretch', 'baseline'] },
    justifyContent: { control: 'inline-radio', options: [undefined, 'start', 'center', 'end', 'between', 'around', 'evenly'] },
  },
  render: (args) => (
    <Stack {...args}>
      <Item>Salsa</Item>
      <Item>Bachata</Item>
      <Item>Kizomba</Item>
    </Stack>
  ),
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Row: Story = { args: { direction: 'row', spacing: 3 } }

export const Responsive: Story = {
  name: 'Per breakpoint',
  args: { direction: { base: 'column', sm: 'row' }, spacing: { base: 2, sm: 6 } },
}

export const Divider: Story = {
  name: 'Dividers',
  render: () => (
    <Stack
      direction="row"
      spacing={3}
      alignItems="center"
      divider={<span aria-hidden="true" className="h-5 w-0.5 rounded-full bg-border" />}
    >
      <span className="text-sm font-bold">12 events</span>
      <span className="text-sm font-bold">4 venues</span>
      <span className="text-sm font-bold">3 styles</span>
    </Stack>
  ),
}
