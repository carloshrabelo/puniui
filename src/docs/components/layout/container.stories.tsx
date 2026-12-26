import type { Meta, StoryObj } from '@storybook/react-vite'
import { Container } from '../../../components/ui/container'

const meta = {
  title: 'Components/Layout/Container',
  component: Container,
  tags: ['beta'],
  args: { maxWidth: 'sm', disableGutters: false },
  argTypes: { maxWidth: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl', false] } },
  render: (args) => (
    <div className="rounded-2xl bg-muted py-4">
      <Container {...args}>
        <div className="rounded-xl border-2 border-dashed border-primary bg-primary/10 p-4 text-sm font-bold text-primary-ink">
          maxWidth = {String(args.maxWidth)}
        </div>
      </Container>
    </div>
  ),
} satisfies Meta<typeof Container>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Widths: Story = {
  render: () => (
    <div className="flex flex-col gap-2 rounded-2xl bg-muted py-4">
      {(['xs', 'sm', 'md', 'lg'] as const).map((maxWidth) => (
        <Container key={maxWidth} maxWidth={maxWidth}>
          <div className="rounded-xl bg-primary/15 px-3 py-2 text-sm font-bold text-primary-ink">{maxWidth}</div>
        </Container>
      ))}
    </div>
  ),
}
