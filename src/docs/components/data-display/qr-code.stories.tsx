import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '../../../components/ui/button'
import { QrCode } from '../../../components/ui/qr-code'

// A small logo for the middle of the code: an inline SVG, so the docs need no network.
const logo =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#6d3fd9"/><circle cx="20" cy="13" r="4" fill="#fff"/><path d="M20 18v8l-5 7M20 26l5 7M12 21l8-3 8 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  )

const meta = {
  title: 'Components/Data display/QR Code',
  component: QrCode,
  tags: ['beta'],
  args: { value: 'https://example.com/events/salsa-night', size: 160, errorLevel: 'M', status: 'active', bordered: true },
  argTypes: {
    errorLevel: { control: 'inline-radio', options: ['L', 'M', 'Q', 'H'] },
    status: { control: 'inline-radio', options: ['active', 'loading', 'expired', 'scanned'] },
    size: { control: { type: 'range', min: 80, max: 320, step: 8 } },
  },
} satisfies Meta<typeof QrCode>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Levels: Story = {
  name: 'Error correction',
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      {(['L', 'M', 'Q', 'H'] as const).map((level) => (
        <figure key={level} className="m-0 flex flex-col items-center gap-2">
          <QrCode value="https://example.com/events/salsa-night" errorLevel={level} size={128} />
          <figcaption className="text-sm font-bold text-muted-foreground">{level}</figcaption>
        </figure>
      ))}
    </div>
  ),
}

export const Colours: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <QrCode value="https://example.com/tickets/2931" color="var(--primary-shadow)" />
      <QrCode
        value="https://example.com/tickets/2931"
        color="var(--primary-shadow)"
        bgColor="#f1ebff"
        bordered={false}
        className="rounded-2xl"
      />
      <QrCode value="https://example.com/tickets/2931" icon={logo} errorLevel="H" />
    </div>
  ),
}

export const Status: Story = {
  render: () => {
    const [status, setStatus] = useState<'active' | 'loading' | 'expired'>('expired')
    const refresh = () => {
      setStatus('loading')
      window.setTimeout(() => setStatus('active'), 1200)
    }
    return (
      <div className="flex flex-wrap items-center gap-4">
        <QrCode value={`https://example.com/login/${status}`} status={status} onRefresh={refresh} />
        <QrCode value="https://example.com/login/scanned" status="scanned" />
        <Button size="small" variant="ghost" onClick={() => setStatus('expired')}>
          Expire the first one
        </Button>
      </div>
    )
  },
}
