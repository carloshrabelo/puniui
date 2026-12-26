import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { useEventListener } from '../../hooks/use-event-listener'

function Demo() {
  const [width, setWidth] = useState(() => window.innerWidth)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [key, setKey] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const [point, setPoint] = useState({ x: 0, y: 0 })
  useEventListener('resize', () => setWidth(window.innerWidth))
  useEventListener('online', () => setOnline(true))
  useEventListener('offline', () => setOnline(false))
  useEventListener('keydown', (event) => setKey(event.key), document)
  useEventListener(
    'pointermove',
    (event) => {
      const rect = box.current!.getBoundingClientRect()
      setPoint({ x: Math.round(event.clientX - rect.left), y: Math.round(event.clientY - rect.top) })
    },
    box,
  )
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ul className="m-0 pl-5 text-sm">
        <li>Window width: {width}px</li>
        <li>Connection: {online ? 'online' : 'offline'}</li>
        <li>Last key: {key ? <kbd>{key === ' ' ? 'Space' : key}</kbd> : 'press any key'}</li>
      </ul>
      <div ref={box} className="flex h-28 items-center justify-center rounded-2xl border-2 border-dashed text-sm text-muted-foreground">
        Pointer at {point.x}, {point.y}
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/useEventListener',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
