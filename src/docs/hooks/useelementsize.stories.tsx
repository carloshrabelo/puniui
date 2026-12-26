import type { Meta, StoryObj } from '@storybook/react-vite'
import { useElementSize } from '../../hooks/use-element-size'

function Demo() {
  const [ref, { width, height }] = useElementSize()
  return (
    <div
      ref={ref}
      className="flex h-32 w-80 max-w-full min-w-40 resize items-center justify-center overflow-auto rounded-2xl border-2 border-b-4 bg-card text-card-foreground"
    >
      <p className="m-0 text-center">
        <strong data-testid="size">
          {Math.round(width)} × {Math.round(height)}
        </strong>
        <br />
        <span className="text-sm text-muted-foreground">Drag the corner to resize</span>
      </p>
    </div>
  )
}

const meta = {
  title: 'Hooks/useElementSize',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
