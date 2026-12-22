import { CalendarDotsIcon, ShareNetworkIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconButton } from '../../../components/ui/button'
import { Tooltip } from '../../../components/ui/tooltip'

const meta = {
  title: 'Components/Data display/Tooltip',
  component: Tooltip,
  tags: ['beta'],
  args: { label: 'Share', side: 'top', align: 'end', children: null },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <div className="flex justify-center pt-10">
      <Tooltip {...args}>
        <IconButton label={args.label} icon={<ShareNetworkIcon weight="duotone" className="size-6" />} />
      </Tooltip>
    </div>
  ),
}

export const Placement: Story = {
  render: () => (
    <div className="flex justify-center gap-16 py-10">
      <Tooltip label="Opens above, aligned to the end">
        <IconButton label="Opens above, aligned to the end" icon={<ShareNetworkIcon weight="duotone" className="size-6" />} />
      </Tooltip>
      <Tooltip label="Opens below, aligned to the start" side="bottom" align="start">
        <IconButton label="Opens below, aligned to the start" icon={<CalendarDotsIcon weight="duotone" className="size-6" />} />
      </Tooltip>
    </div>
  ),
}
