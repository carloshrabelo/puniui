import { TextAlignCenterIcon, TextAlignLeftIcon, TextBIcon, TextItalicIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, IconButton } from '../../../components/ui/button'
import { Divider } from '../../../components/ui/divider'

const meta = {
  title: 'Components/Data display/Divider',
  component: Divider,
  tags: ['beta'],
  args: { orientation: 'horizontal', variant: 'fullWidth', textAlign: 'center' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: { control: 'inline-radio', options: ['fullWidth', 'inset', 'middle'] },
    textAlign: { control: 'inline-radio', options: ['center', 'left', 'right'] },
  },
  render: (args) => (
    <div className="flex max-w-md flex-col gap-3 rounded-2xl border-2 border-border bg-card py-4 text-sm">
      <p className="m-0 px-4">Salsa night at the Miradouro</p>
      <Divider {...args} />
      <p className="m-0 px-4">Bachata workshop</p>
    </div>
  ),
} satisfies Meta<typeof Divider>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithText: Story = {
  name: 'With text',
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Button fullWidth>Sign in with email</Button>
      <Divider>or</Divider>
      <Button fullWidth variant="secondary">
        Continue as guest
      </Button>
      <Divider textAlign="left">Today</Divider>
      <Divider textAlign="right">Tomorrow</Divider>
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <div className="inline-flex items-center gap-1 rounded-2xl border-2 border-b-4 border-border bg-card p-1">
      <IconButton label="Bold" icon={<TextBIcon weight="bold" className="size-5" />} size="small" />
      <IconButton label="Italic" icon={<TextItalicIcon weight="bold" className="size-5" />} size="small" />
      <Divider orientation="vertical" variant="middle" decorative />
      <IconButton label="Align left" icon={<TextAlignLeftIcon weight="bold" className="size-5" />} size="small" />
      <IconButton label="Align center" icon={<TextAlignCenterIcon weight="bold" className="size-5" />} size="small" />
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-3 rounded-2xl border-2 border-border bg-card py-4 text-sm">
      <span className="px-4 text-muted-foreground">fullWidth</span>
      <Divider />
      <span className="px-4 text-muted-foreground">inset (after a list icon)</span>
      <Divider variant="inset" />
      <span className="px-4 text-muted-foreground">middle</span>
      <Divider variant="middle" />
    </div>
  ),
}
