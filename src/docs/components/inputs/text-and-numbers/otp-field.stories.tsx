import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { OtpField } from '../../../../components/ui/otp-field'

const meta = {
  title: 'Components/Inputs/Text & numbers/OTP Field',
  component: OtpField,
  tags: ['beta'],
  args: {
    label: 'Verification code',
    length: 6,
    mode: 'numeric',
    mask: false,
    error: false,
    disabled: false,
    size: 'medium',
    helperText: '',
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['numeric', 'alphanumeric'] },
    size: { control: 'inline-radio', options: ['small', 'medium'] },
  },
  render: function Render(args) {
    const [completed, setCompleted] = useState('')
    return (
      <div className="flex flex-col gap-3">
        <OtpField {...args} onComplete={setCompleted} />
        <p className="m-0 text-sm text-muted-foreground">
          Completed: <strong className="text-foreground tabular-nums">{completed || 'not yet'}</strong>
        </p>
      </div>
    )
  },
} satisfies Meta<typeof OtpField>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Controlled: Story = {
  render: function Render() {
    const [code, setCode] = useState('')
    const wrong = code.length === 4 && code !== '2468'
    return (
      <OtpField
        label="PIN"
        length={4}
        mask
        value={code}
        onChange={setCode}
        error={wrong}
        helperText={wrong ? 'Wrong PIN. Try 2468.' : 'Enter the 4-digit PIN of the venue.'}
      />
    )
  },
}

export const Alphanumeric: Story = {
  render: () => <OtpField label="Ticket code" length={5} mode="alphanumeric" size="small" helperText="Letters and digits, e.g. SALSA." />,
}
