import type { Meta, StoryObj } from '@storybook/react-vite'
import { BorderBeam } from '../../../components/ui/border-beam'
import { Button } from '../../../components/ui/button'

const meta = {
  title: 'Components/Utils/Border Beam',
  component: BorderBeam,
  tags: ['beta'],
  args: { color: 'primary', duration: 6, length: 0.2, borderWidth: 2, paused: false },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'badge', 'success', 'warning', 'info', 'error'] },
    length: { control: { type: 'range', min: 0.05, max: 0.6, step: 0.05 } },
    duration: { control: { type: 'range', min: 1, max: 12, step: 1 } },
  },
  render: (args) => (
    <BorderBeam {...args} className="max-w-sm rounded-2xl">
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-b-4 border-border bg-card p-4">
        <span className="text-xs font-extrabold tracking-widest text-primary-ink uppercase">New</span>
        <h3 className="m-0 text-lg font-semibold">Week shot</h3>
        <p className="m-0 text-sm text-muted-foreground">Share the whole week of events as one picture.</p>
      </div>
    </BorderBeam>
  ),
} satisfies Meta<typeof BorderBeam>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Colours: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(['primary', 'badge', 'success', 'info'] as const).map((color, index) => (
        <BorderBeam key={color} color={color} duration={4 + index} className="rounded-2xl">
          <div className="rounded-2xl border-2 border-b-4 border-border bg-card px-5 py-4 text-sm font-bold">{color}</div>
        </BorderBeam>
      ))}
    </div>
  ),
}

export const OnAButton: Story = {
  name: 'On a button',
  render: () => (
    <BorderBeam color="badge" length={0.35} duration={3} className="inline-block rounded-2xl">
      <Button variant="secondary">Live now</Button>
    </BorderBeam>
  ),
}
