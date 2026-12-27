import { BellIcon, ChatTeardropIcon, ShoppingCartIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../../../components/ui/avatar'
import { Badge } from '../../../components/ui/badge'
import { Button, IconButton } from '../../../components/ui/button'

const bell = <BellIcon weight="duotone" className="size-6" />

const meta = {
  title: 'Components/Data display/Badge',
  component: Badge,
  tags: ['beta'],
  args: { content: 4, max: 99, color: 'default', variant: 'standard', showZero: false, invisible: false, children: null },
  argTypes: {
    color: { control: 'inline-radio', options: ['default', 'primary', 'success', 'error', 'warning', 'info'] },
    variant: { control: 'inline-radio', options: ['standard', 'dot'] },
    children: { control: false },
  },
  render: (args) => (
    <Badge {...args}>
      <IconButton
        label={`Notifications (${typeof args.content === 'number' || typeof args.content === 'string' ? args.content : 'some'} new)`}
        icon={bell}
      />
    </Badge>
  ),
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {(['default', 'primary', 'success', 'error', 'warning', 'info'] as const).map((color) => (
        <Badge key={color} content={4} color={color}>
          <IconButton label={`${color}: 4`} icon={bell} />
        </Badge>
      ))}
    </div>
  ),
}

export const Max: Story = {
  name: 'Maximum and zero',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Badge content={99}>
        <IconButton label="Messages (99)" icon={<ChatTeardropIcon weight="duotone" className="size-6" />} />
      </Badge>
      <Badge content={1000}>
        <IconButton label="Messages (1000)" icon={<ChatTeardropIcon weight="duotone" className="size-6" />} />
      </Badge>
      <Badge content={1000} max={999}>
        <IconButton label="Messages (1000)" icon={<ChatTeardropIcon weight="duotone" className="size-6" />} />
      </Badge>
      <Badge content={0}>
        <IconButton label="Messages (none)" icon={<ChatTeardropIcon weight="duotone" className="size-6" />} />
      </Badge>
      <Badge content={0} showZero>
        <IconButton label="Messages (0)" icon={<ChatTeardropIcon weight="duotone" className="size-6" />} />
      </Badge>
    </div>
  ),
}

export const Dot: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Badge variant="dot" color="error">
        <IconButton label="Notifications (new)" icon={bell} />
      </Badge>
      <Badge variant="dot" color="success" anchor={{ vertical: 'bottom', horizontal: 'right' }}>
        <Avatar name="Ana Lima" />
      </Badge>
    </div>
  ),
}

export const Toggle: Story = {
  name: 'Showing and hiding',
  render: function Render() {
    const [count, setCount] = useState(2)
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Badge content={count} color="primary">
          <IconButton label={`Cart (${count} items)`} icon={<ShoppingCartIcon weight="duotone" className="size-6" />} />
        </Badge>
        <Button size="small" variant="secondary" onClick={() => setCount(count + 1)}>
          Add
        </Button>
        <Button size="small" variant="ghost" onClick={() => setCount(0)}>
          Empty
        </Button>
      </div>
    )
  },
}
