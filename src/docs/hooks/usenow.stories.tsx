import type { Meta, StoryObj } from '@storybook/react-vite'
import { useNow } from '../../hooks/use-now'

const start = new Date()
start.setHours(start.getHours() + 2, 0, 0, 0)

function Demo() {
  const now = useNow(1000)
  const minute = useNow()
  const left = Math.max(0, start.getTime() - now)
  const h = Math.floor(left / 3_600_000)
  const m = Math.floor((left % 3_600_000) / 60_000)
  const s = Math.floor((left % 60_000) / 1000)
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0">
        Each second: <strong data-testid="seconds">{new Date(now).toLocaleTimeString()}</strong>
      </p>
      <p className="m-0">
        Each minute: <strong>{new Date(minute).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
      </p>
      <p className="m-0">
        The class starts in{' '}
        <strong>
          {h}h {String(m).padStart(2, '0')}m {String(s).padStart(2, '0')}s
        </strong>
        .
      </p>
    </div>
  )
}

const meta = {
  title: 'Hooks/useNow',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
