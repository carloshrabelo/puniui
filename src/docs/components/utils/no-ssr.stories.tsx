import type { Meta, StoryObj } from '@storybook/react-vite'
import { NoSsr } from '../../../components/ui/no-ssr'
import { Skeleton } from '../../../components/ui/skeleton'

function LocalTime() {
  return <span className="tabular-nums">{new Date().toLocaleTimeString()}</span>
}

const meta = {
  title: 'Components/Utils/No SSR',
  component: NoSsr,
  tags: ['beta'],
  args: { children: null, defer: false },
  argTypes: { children: { control: false }, fallback: { control: false } },
} satisfies Meta<typeof NoSsr>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <p className="m-0">
      Your time:{' '}
      <NoSsr {...args} fallback={<Skeleton className="inline-block h-4 w-20 align-middle" />}>
        <LocalTime />
      </NoSsr>
    </p>
  ),
}
