import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar } from '../../../components/ui/avatar'
import { Status } from '../../../components/ui/status'

const meta = {
  title: 'Components/Data display/Status',
  component: Status,
  tags: ['beta', 'new'],
  args: { color: 'success', size: 'medium', label: 'Online', pulse: false },
  argTypes: {
    color: { control: 'inline-radio', options: ['neutral', 'primary', 'success', 'warning', 'error', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
} satisfies Meta<typeof Status>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const WithText: Story = {
  name: 'With text',
  render: () => (
    <div className="flex flex-col gap-2 text-sm font-bold">
      <span className="inline-flex items-center gap-2">
        <Status color="error" pulse /> Live now
      </span>
      <span className="inline-flex items-center gap-2">
        <Status color="success" /> Tickets on sale
      </span>
      <span className="inline-flex items-center gap-2">
        <Status /> Ended
      </span>
    </div>
  ),
}

export const OnAnAvatar: Story = {
  name: 'On an avatar',
  render: () => (
    <div className="flex gap-4">
      {(
        [
          ['Ana Lima', 'success', 'Online'],
          ['Rui Costa', 'warning', 'Away'],
          ['Eva Reis', 'neutral', 'Offline'],
        ] as const
      ).map(([name, color, label]) => (
        <span key={name} className="relative inline-flex">
          <Avatar name={name} size="large" />
          <Status color={color} label={label} size="large" className="absolute right-0 bottom-0 border-2 border-card" />
        </span>
      ))}
    </div>
  ),
}

export const ColoursAndSizes: Story = {
  name: 'Colours and sizes',
  render: () => (
    <div className="flex flex-col gap-3">
      {(['small', 'medium', 'large'] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          {(['neutral', 'primary', 'success', 'warning', 'error', 'info'] as const).map((color) => (
            <Status key={color} size={size} color={color} />
          ))}
        </div>
      ))}
    </div>
  ),
}
