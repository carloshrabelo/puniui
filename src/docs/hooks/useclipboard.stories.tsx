import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../components/ui/button'
import { TextField } from '../../components/ui/text-field'
import { useClipboard } from '../../hooks/use-clipboard'

function Demo() {
  const link = 'https://lisbon.dance/e/salsa-night'
  const { copy, copied, error } = useClipboard()
  return (
    <div className="flex max-w-md flex-col gap-3">
      <TextField label="Share link" value={link} readOnly />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="small" onClick={() => void copy(link)}>
          {copied ? 'Copied' : 'Copy link'}
        </Button>
        <span role="status" className="text-sm text-muted-foreground">
          {copied ? 'The link is in your clipboard.' : error ? `Could not copy: ${error.message}` : ''}
        </span>
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/useClipboard',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
