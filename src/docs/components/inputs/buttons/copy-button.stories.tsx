import type { Meta, StoryObj } from '@storybook/react-vite'
import { CopyButton } from '../../../../components/ui/copy-button'

const meta = {
  title: 'Components/Inputs/Buttons/Copy Button',
  component: CopyButton,
  tags: ['beta', 'new'],
  args: { text: 'https://example.com/salsa-night', label: 'Copy link', size: 'medium' },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium', 'large'] } },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const NextToText: Story = {
  name: 'Next to what it copies',
  render: () => (
    <div className="flex max-w-sm items-center justify-between gap-2 rounded-2xl border-2 border-b-4 border-border bg-card py-1 pr-1 pl-4">
      <span className="text-sm">
        Discount code: <strong>SALSA10</strong>
      </span>
      <CopyButton text="SALSA10" label="Copy the discount code" />
    </div>
  ),
}
