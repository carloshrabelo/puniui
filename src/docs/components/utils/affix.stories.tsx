import type { Meta, StoryObj } from '@storybook/react-vite'
import { useRef, useState } from 'react'
import { Affix } from '../../../components/ui/affix'
import { Button } from '../../../components/ui/button'

const Lines = ({ count }: { count: number }) =>
  Array.from({ length: count }, (_, index) => (
    <p key={index} className="m-0 py-2 text-sm text-muted-foreground">
      Event {index + 1}: social dance at 22:00
    </p>
  ))

const meta = {
  title: 'Components/Utils/Affix',
  component: Affix,
  tags: ['beta'],
  args: { offsetTop: 0, children: null },
  argTypes: { children: { control: false }, target: { control: false } },
  render: function Render(args) {
    const [affixed, setAffixed] = useState(false)
    return (
      <div className="flex flex-col gap-3">
        <div
          tabIndex={0}
          role="region"
          aria-label="Scrolling area"
          className="h-72 overflow-y-auto rounded-2xl border-2 border-border bg-card px-4"
        >
          <Lines count={3} />
          <Affix {...args} onChange={setAffixed} className="data-affixed:shadow-md">
            <div className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-border bg-card p-2">
              <Button size="small">Filters</Button>
              <span className="text-sm font-bold">48 events</span>
            </div>
          </Affix>
          <Lines count={30} />
        </div>
        <p className="m-0 text-sm text-muted-foreground">
          Affixed: <strong className="text-foreground">{affixed ? 'yes' : 'no'}</strong>
        </p>
      </div>
    )
  },
} satisfies Meta<typeof Affix>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Bottom: Story = {
  render: () => (
    <div
      tabIndex={0}
      role="region"
      aria-label="Scrolling area"
      className="h-72 overflow-y-auto rounded-2xl border-2 border-border bg-card px-4"
    >
      <Lines count={20} />
      <Affix offsetBottom={8}>
        <Button fullWidth>Buy tickets</Button>
      </Affix>
      <Lines count={6} />
    </div>
  ),
}

export const OtherTarget: Story = {
  name: 'Clipped by an ancestor',
  render: function Render() {
    const scroller = useRef<HTMLDivElement>(null)
    return (
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="Scrolling area"
        className="h-72 overflow-y-auto rounded-2xl border-2 border-border bg-card p-4"
      >
        <Lines count={2} />
        <div className="overflow-hidden rounded-2xl border-2 border-border p-4">
          <Affix target={scroller} offsetTop={8} className="rounded-2xl data-affixed:shadow-md">
            <div className="rounded-2xl border-2 border-b-4 border-border bg-card p-3 text-sm font-bold">Saturday · 12 events</div>
          </Affix>
          <Lines count={20} />
        </div>
        <Lines count={12} />
      </div>
    )
  },
}
