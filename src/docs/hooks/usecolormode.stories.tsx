import type { Meta, StoryObj } from '@storybook/react-vite'
import { Segmented } from '../../components/ui/segmented'
import { Button } from '../../components/ui/button'
import { type ColorModePreference, useColorMode } from '../../hooks/use-color-mode'
import { cn } from '../../lib/utils'

function Demo() {
  // A key of its own, so the demo does not change the mode you chose for these docs.
  const { mode, preference, setPreference, toggle } = useColorMode({ storageKey: 'puniui-demo-color-mode', target: demoTarget })
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented<ColorModePreference>
        label="Colour mode"
        value={preference}
        onChange={setPreference}
        options={[
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
          { value: 'system', label: 'System' },
        ]}
      />
      <div
        id="color-mode-demo"
        className={cn('w-full max-w-sm rounded-2xl border-2 border-b-4 bg-card p-4 text-card-foreground', mode === 'dark' && 'dark')}
      >
        <p className="m-0">
          Showing <strong data-testid="mode">{mode}</strong> mode{preference === 'system' ? ', from your system setting' : ''}.
        </p>
        <Button className="mt-3" size="small" variant="secondary" onClick={toggle}>
          Toggle
        </Button>
      </div>
    </div>
  )
}
const demoTarget = () => document.getElementById('color-mode-demo')

const meta = {
  title: 'Hooks/useColorMode',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
