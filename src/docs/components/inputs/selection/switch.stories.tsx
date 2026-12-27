import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'
import { Switch } from '../../../../components/ui/switch'

function ControlledSwitch(props: Omit<ComponentProps<typeof Switch>, 'checked' | 'onChange'> & { initial?: boolean }) {
  const [checked, setChecked] = useState(props.initial ?? false)
  return <Switch {...props} checked={checked} onChange={setChecked} />
}

const meta = {
  title: 'Components/Inputs/Selection/Switch',
  component: Switch,
  tags: ['beta'],
  args: { checked: true, onChange: () => {}, label: 'Show distances' },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = { render: () => <ControlledSwitch label="Show distances" initial /> }

export const States: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <ControlledSwitch label="Off" />
      <ControlledSwitch label="On" initial />
      <ControlledSwitch label="Disabled" disabled />
    </div>
  ),
}

export const LabelledElsewhere: Story = {
  render: () => (
    <div className="flex items-center justify-between gap-6">
      <span id="notifications-label">Notifications</span>
      <ControlledSwitch labelledBy="notifications-label" initial />
    </div>
  ),
}
