import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ReactNode, useState } from 'react'
import { Card } from '../../../components/ui/card'
import { Segmented } from '../../../components/ui/segmented'
import { Switch } from '../../../components/ui/switch'
import { Collapse, Fade, Grow, Slide } from '../../../components/ui/transitions'

function Box({ children = 'Salsa night' }: { children?: ReactNode }) {
  return <Card className="w-48 text-center font-bold">{children}</Card>
}

function Toggle({ children }: { children: (shown: boolean) => ReactNode }) {
  const [shown, setShown] = useState(true)
  return (
    <div className="flex flex-col items-start gap-4">
      <Switch label="Show" checked={shown} onChange={setShown} />
      {children(shown)}
    </div>
  )
}

const meta = {
  title: 'Components/Utils/Transitions',
  component: Fade,
  subcomponents: { Grow, Slide, Collapse },
  tags: ['beta'],
  args: { in: true, timeout: 200, appear: true, unmountOnExit: false, children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Fade>

export default meta
type Story = StoryObj<typeof meta>

export const FadeStory: Story = {
  name: 'Fade',
  render: (args) => (
    <Toggle>
      {(shown) => (
        <Fade {...args} in={shown}>
          <Box />
        </Fade>
      )}
    </Toggle>
  ),
}

export const GrowStory: Story = {
  name: 'Grow',
  render: () => (
    <Toggle>
      {(shown) => (
        <div className="flex flex-wrap gap-4">
          <Grow in={shown}>
            <Box>From the center</Box>
          </Grow>
          <Grow in={shown} origin="top left" timeout={300}>
            <Box>From the top left</Box>
          </Grow>
        </div>
      )}
    </Toggle>
  ),
}

const directions = [
  { value: 'up', label: 'Up' },
  { value: 'down', label: 'Down' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
] as const

export const SlideStory: Story = {
  name: 'Slide',
  render: function Render() {
    const [direction, setDirection] = useState<(typeof directions)[number]['value']>('up')
    return (
      <Toggle>
        {(shown) => (
          <div className="flex max-w-full min-w-0 flex-col gap-3">
            <Segmented label="Direction" options={directions} value={direction} onChange={setDirection} />
            <div className="flex h-32 w-72 max-w-full items-center justify-center overflow-hidden rounded-2xl border-2 bg-muted">
              <Slide in={shown} direction={direction} timeout={250}>
                <Box />
              </Slide>
            </div>
          </div>
        )}
      </Toggle>
    )
  },
}

export const CollapseStory: Story = {
  name: 'Collapse',
  render: () => (
    <Toggle>
      {(shown) => (
        <div className="w-72 max-w-full">
          <Collapse in={shown} timeout={250}>
            <Card className="text-sm">
              Doors open at 21h. Beginner class first, then a social until 2h. Bring water and comfortable shoes.
            </Card>
          </Collapse>
          <p className="m-0 mt-2 text-sm text-muted-foreground">The text under it moves with it.</p>
        </div>
      )}
    </Toggle>
  ),
}

export const UnmountOnExit: Story = {
  name: 'Unmount on exit',
  render: function Render() {
    const [exits, setExits] = useState(0)
    return (
      <Toggle>
        {(shown) => (
          <div className="flex flex-col gap-2">
            <Fade in={shown} unmountOnExit onExited={() => setExits((n) => n + 1)}>
              <Box>Removed when hidden</Box>
            </Fade>
            <p className="m-0 text-sm text-muted-foreground">Exits so far: {exits}</p>
          </div>
        )}
      </Toggle>
    )
  },
}
