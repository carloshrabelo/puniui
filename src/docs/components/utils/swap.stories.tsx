import type { Meta, StoryObj } from '@storybook/react-vite'
import { ListIcon, MoonIcon, PauseIcon, PlayIcon, SunIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { IconButton } from '../../../components/ui/button'
import { Swap } from '../../../components/ui/swap'

const meta = {
  title: 'Components/Utils/Swap',
  component: Swap,
  tags: ['beta', 'new'],
  args: {
    active: false,
    effect: 'rotate',
    on: <MoonIcon weight="duotone" className="size-8" />,
    off: <SunIcon weight="duotone" className="size-8" />,
  },
  argTypes: { effect: { control: 'inline-radio', options: ['rotate', 'flip', 'fade'] }, on: { control: false }, off: { control: false } },
} satisfies Meta<typeof Swap>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

function Toggles() {
  const [menu, setMenu] = useState(false)
  const [playing, setPlaying] = useState(false)
  return (
    <div className="flex gap-4">
      <IconButton
        variant="secondary"
        label={menu ? 'Close menu' : 'Open menu'}
        icon={<Swap active={menu} on={<XIcon className="size-6" />} off={<ListIcon className="size-6" />} />}
        onClick={() => setMenu(!menu)}
      />
      <IconButton
        variant="primary"
        label={playing ? 'Pause' : 'Play'}
        icon={<Swap active={playing} on={<PauseIcon className="size-6" />} off={<PlayIcon className="size-6" />} />}
        onClick={() => setPlaying(!playing)}
      />
    </div>
  )
}

export const InAButton: Story = { name: 'In a button', render: () => <Toggles /> }

function AllEffects() {
  const [dark, setDark] = useState(false)
  return (
    <div className="flex gap-4">
      {(['rotate', 'flip', 'fade'] as const).map((effect) => (
        <IconButton
          key={effect}
          variant="secondary"
          label={`Dark mode, ${effect}`}
          aria-pressed={dark}
          icon={<Swap effect={effect} active={dark} on={<MoonIcon className="size-6" />} off={<SunIcon className="size-6" />} />}
          onClick={() => setDark(!dark)}
        />
      ))}
    </div>
  )
}

export const Effects: Story = { render: () => <AllEffects /> }
