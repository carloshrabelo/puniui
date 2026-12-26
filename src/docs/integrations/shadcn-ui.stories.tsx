import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../components/ui/button'

const meta = {
  title: 'Integrations/shadcn∕ui',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** The classes of the stock shadcn/ui Button (default and outline variants), with no PuniUI code. */
const shadcnButton =
  'inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export const SideBySide: Story = {
  name: 'Side by side',
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-28 text-sm text-muted-foreground">shadcn/ui</span>
        <button type="button" className={`${shadcnButton} bg-primary text-primary-foreground hover:bg-primary/90`}>
          Save
        </button>
        <button type="button" className={`${shadcnButton} border border-input bg-background hover:bg-accent hover:text-accent-foreground`}>
          Cancel
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-28 text-sm text-muted-foreground">PuniUI</span>
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </div>
    </div>
  ),
}
