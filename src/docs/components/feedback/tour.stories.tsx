import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Tour, type TourStep } from '../../../components/ui/tour'

const meta = {
  title: 'Components/Feedback/Tour',
  component: Tour,
  tags: ['beta'],
  args: { open: false, onClose: () => {}, steps: [], mask: true, padding: 6 },
  argTypes: { steps: { control: false }, open: { control: false } },
} satisfies Meta<typeof Tour>

export default meta
type Story = StoryObj<typeof meta>

function Demo({ mask = true }: { mask?: boolean }) {
  const [open, setOpen] = useState(false)
  const search = useRef<HTMLDivElement>(null)
  const filters = useRef<HTMLDivElement>(null)
  const save = useRef<HTMLButtonElement>(null)
  const steps: TourStep[] = [
    { title: 'Welcome to the agenda', description: 'A quick look at the three things you will use the most.' },
    { target: () => search.current, title: 'Search', description: 'Find events by name, venue or dance style.' },
    { target: () => filters.current, title: 'Filters', description: 'Only free events, or only near you.', placement: 'right' },
    { target: () => save.current, title: 'Save', description: 'Saved events get a reminder the day before.', placement: 'top' },
  ]
  return (
    <div className="flex flex-col gap-4">
      <Button className="self-start" onClick={() => setOpen(true)}>
        Start the tour
      </Button>
      <Card className="flex max-w-lg flex-col gap-4">
        <div ref={search} className="rounded-xl border-2 border-border px-3 py-2 text-sm text-muted-foreground">
          Search events…
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <div ref={filters} className="flex flex-col gap-1 rounded-xl bg-muted p-3 text-sm">
            <span>☐ Free only</span>
            <span>☐ Near me</span>
          </div>
          <div className="flex-1 text-sm">
            <p className="m-0 font-semibold">Salsa night</p>
            <p className="m-0 text-muted-foreground">Friday, 21:00</p>
            <Button ref={save} size="small" variant="secondary" className="mt-2">
              Save
            </Button>
          </div>
        </div>
      </Card>
      <Tour open={open} onClose={() => setOpen(false)} steps={steps} mask={mask} />
    </div>
  )
}

export const Basic: Story = { render: () => <Demo /> }

export const WithoutMask: Story = { name: 'Without mask', render: () => <Demo mask={false} /> }
