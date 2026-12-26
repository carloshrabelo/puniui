import type { Meta, StoryObj } from '@storybook/react-vite'
import { Box } from '../../../components/ui/box'

const meta = {
  title: 'Components/Layout/Box',
  component: Box,
  tags: ['beta'],
  args: { as: 'div', className: 'rounded-2xl border-2 border-dashed border-primary bg-primary/10 p-6 font-bold text-primary-ink' },
  argTypes: { as: { control: 'select', options: ['div', 'span', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav'] } },
  render: (args) => <Box {...args}>This Box is a {args.as ?? 'div'}</Box>,
} satisfies Meta<typeof Box>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const AsElement: Story = {
  name: 'Element',
  render: () => (
    <Box as="section" aria-label="Next event" className="flex items-center gap-4 rounded-2xl bg-card p-4">
      <Box className="size-12 rounded-xl bg-primary" />
      <Box>
        <Box className="font-bold">Salsa night</Box>
        <Box as="span" className="text-sm text-muted-foreground">
          Friday, 22:00
        </Box>
      </Box>
    </Box>
  ),
}
