import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../components/ui/button'
import { Dialog } from '../../components/ui/dialog'
import { Switch } from '../../components/ui/switch'
import { useDisclosure } from '../../hooks/use-disclosure'
import { useToggle } from '../../hooks/use-toggle'

function Demo() {
  const dialog = useDisclosure()
  const [compact, toggleCompact] = useToggle(false)
  return (
    <div className="flex flex-col items-start gap-4">
      <Button onClick={dialog.onOpen}>Open the dialog</Button>
      <Dialog open={dialog.open} onClose={dialog.onClose} title="Saved">
        <p className="m-0">Your booking for Saturday's salsa night is saved.</p>
      </Dialog>
      <Switch checked={compact} onChange={toggleCompact} label="Compact list" />
      <p className="m-0 text-sm text-muted-foreground">The list is {compact ? 'compact' : 'roomy'}.</p>
    </div>
  )
}

const meta = {
  title: 'Hooks/useDisclosure',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
