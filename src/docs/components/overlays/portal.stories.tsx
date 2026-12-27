import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Portal } from '../../../components/ui/portal'

const meta = {
  title: 'Components/Overlays/Portal',
  component: Portal,
  tags: ['beta'],
  args: { children: null, disablePortal: false },
  argTypes: { children: { control: false }, container: { control: false } },
  render: function Render(args) {
    const [shown, setShown] = useState(false)
    const [container, setContainer] = useState<HTMLDivElement | null>(null)
    return (
      <div className="flex flex-col gap-3">
        <Button variant="secondary" onClick={() => setShown(!shown)} className="self-start">
          {shown ? 'Unmount' : 'Mount'} the child
        </Button>
        <div className="flex flex-wrap gap-3 text-sm">
          <div className="w-60 rounded-2xl border-2 border-border bg-card p-3">
            <p className="m-0 mb-2 font-bold">Where it is written</p>
            {shown && (
              <Portal {...args} container={container}>
                <span className="inline-block rounded-lg bg-primary px-2 py-1 font-bold text-primary-foreground">I am the child</span>
              </Portal>
            )}
          </div>
          <div ref={setContainer} className="w-60 rounded-2xl border-2 border-dashed border-primary/60 bg-card p-3">
            <p className="m-0 mb-2 font-bold">Where it renders</p>
          </div>
        </div>
      </div>
    )
  },
} satisfies Meta<typeof Portal>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}
