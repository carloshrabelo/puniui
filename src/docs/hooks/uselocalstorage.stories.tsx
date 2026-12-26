import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../components/ui/button'
import { TextField } from '../../components/ui/text-field'
import { useLocalStorage } from '../../hooks/use-local-storage'

function Demo() {
  const [name, setName, remove] = useLocalStorage('puniui-demo-name', '')
  const [visits, setVisits] = useLocalStorage('puniui-demo-visits', 0)
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <TextField
        label="Your name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        helperText="Reload the page, or open it in another tab."
      />
      <p className="m-0">{name ? `Hello, ${name}!` : 'Type a name above.'}</p>
      <div className="flex flex-wrap gap-3">
        <Button size="small" variant="secondary" onClick={() => setVisits((n) => n + 1)}>
          Clicked {visits} times
        </Button>
        <Button size="small" variant="ghost" onClick={remove}>
          Forget the name
        </Button>
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/useLocalStorage',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
