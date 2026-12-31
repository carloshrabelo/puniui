import type { Meta, StoryObj } from '@storybook/react-vite'
import { Kbd } from '../../../components/ui/kbd'

const meta = {
  title: 'Components/Data display/Kbd',
  component: Kbd,
  tags: ['beta', 'new'],
  args: { children: 'K', size: 'medium' },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium', 'large'] } },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Shortcut: Story = {
  render: () => (
    <p className="m-0">
      Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search.
    </p>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Kbd size="small">Esc</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd size="large">Esc</Kbd>
    </div>
  ),
}
