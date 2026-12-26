import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Splitter, SplitterPanel } from '../../../components/ui/splitter'

const Pane = ({ title, children }: { title: string; children?: string }) => (
  <div className="flex h-full flex-col gap-1 p-4">
    <strong className="text-sm">{title}</strong>
    {children && <p className="m-0 text-sm text-muted-foreground">{children}</p>}
  </div>
)

const meta = {
  title: 'Components/Layout/Splitter',
  component: Splitter,
  subcomponents: { SplitterPanel },
  tags: ['beta'],
  args: { orientation: 'horizontal', keyboardStep: 5, children: null },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, children: { control: false } },
  render: (args) => (
    <Splitter {...args} className="h-64 rounded-2xl border-2 border-border bg-card">
      <SplitterPanel label="Filters" defaultSize={30} min={20} max={50}>
        <Pane title="Filters">Styles, price and day.</Pane>
      </SplitterPanel>
      <SplitterPanel label="Events">
        <Pane title="Events">Drag the divider, or focus it and use the arrow keys.</Pane>
      </SplitterPanel>
    </Splitter>
  ),
} satisfies Meta<typeof Splitter>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Vertical: Story = {
  render: () => (
    <Splitter orientation="vertical" className="h-80 rounded-2xl border-2 border-border bg-card">
      <SplitterPanel label="Map" defaultSize={60} min={30}>
        <Pane title="Map" />
      </SplitterPanel>
      <SplitterPanel label="List" min={20}>
        <Pane title="List" />
      </SplitterPanel>
    </Splitter>
  ),
}

export const Collapsible: Story = {
  render: function Render() {
    const [sizes, setSizes] = useState('25 · 50 · 25')
    return (
      <div className="flex flex-col gap-3">
        <Splitter
          onResize={(next) => setSizes(next.map((size) => Math.round(size)).join(' · '))}
          className="h-64 rounded-2xl border-2 border-border bg-card"
        >
          <SplitterPanel label="Venues" defaultSize={25} collapsible>
            <Pane title="Venues">Enter on the divider, or a double click, folds this panel.</Pane>
          </SplitterPanel>
          <SplitterPanel label="Agenda" defaultSize={50} min={30}>
            <Pane title="Agenda" />
          </SplitterPanel>
          <SplitterPanel label="Details" defaultSize={25} collapsible>
            <Pane title="Details" />
          </SplitterPanel>
        </Splitter>
        <p className="m-0 text-sm text-muted-foreground">
          Sizes: <strong className="text-foreground tabular-nums">{sizes}</strong>
        </p>
      </div>
    )
  },
}
