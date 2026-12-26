import { ChatTextIcon, ExportIcon, ImageSquareIcon, ImagesIcon, LinkIcon, PencilSimpleIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { SpeedDial } from '../../../components/ui/speed-dial'

const icon = 'size-5'

const shareActions = (run: (what: string) => void) => [
  { label: 'Day image', icon: <ImageSquareIcon weight="bold" className={icon} />, onClick: () => run('Day image') },
  { label: 'Week image', icon: <ImagesIcon weight="bold" className={icon} />, onClick: () => run('Week image') },
  { label: 'Text', icon: <ChatTextIcon weight="bold" className={icon} />, onClick: () => run('Text') },
]

const meta = {
  title: 'Components/Navigation/Speed Dial',
  component: SpeedDial,
  tags: ['beta'],
  args: {
    label: 'Share the agenda',
    icon: <ExportIcon weight="bold" className="size-7" />,
    actions: [],
    hint: 'Share the agenda',
    color: 'primary',
  },
  argTypes: {
    icon: { control: false },
    openIcon: { control: false },
    actions: { control: false },
    color: { control: 'inline-radio', options: ['default', 'primary', 'success', 'error', 'warning', 'info'] },
  },
  render: function Render(args) {
    const [last, setLast] = useState('nothing yet')
    return (
      <div className="relative h-96 max-w-md overflow-hidden rounded-2xl border-2 border-border bg-background">
        <p className="m-0 p-4 text-sm text-muted-foreground">
          Picked: <strong className="text-foreground">{last}</strong>
        </p>
        <SpeedDial {...args} actions={shareActions(setLast)} className="absolute right-5 bottom-6" />
      </div>
    )
  },
} satisfies Meta<typeof SpeedDial>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Loading: Story = {
  name: 'While an action runs',
  render: function Render(args) {
    const [busy, setBusy] = useState(false)
    const run = () => {
      setBusy(true)
      setTimeout(() => setBusy(false), 1500)
    }
    return (
      <div className="relative h-96 max-w-md overflow-hidden rounded-2xl border-2 border-border bg-background">
        <SpeedDial
          {...args}
          hint={busy ? 'Making the image…' : 'Share the agenda'}
          loading={busy}
          actions={shareActions(run)}
          className="absolute right-5 bottom-6"
        />
      </div>
    )
  },
}

export const Other: Story = {
  name: 'Without a hint',
  render: () => (
    <div className="relative h-72 max-w-md overflow-hidden rounded-2xl border-2 border-border bg-background">
      <SpeedDial
        label="Event actions"
        color="default"
        icon={<PencilSimpleIcon weight="bold" className="size-7" />}
        defaultOpen
        actions={[
          { label: 'Edit', icon: <PencilSimpleIcon weight="bold" className={icon} />, onClick: () => {} },
          { label: 'Copy link', icon: <LinkIcon weight="bold" className={icon} />, onClick: () => {} },
          { label: 'Share (soon)', icon: <ExportIcon weight="bold" className={icon} />, onClick: () => {}, disabled: true },
        ]}
        className="absolute right-5 bottom-6"
      />
    </div>
  ),
}
