import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { Grid, GridItem } from '../../../components/ui/grid'

const Cell = ({ children }: { children: ReactNode }) => (
  <div className="rounded-xl border-2 border-border bg-card px-3 py-3 text-center text-sm font-bold">{children}</div>
)

const meta = {
  title: 'Components/Layout/Grid',
  component: Grid,
  subcomponents: { GridItem },
  tags: ['beta'],
  args: { columns: 12, spacing: 4 },
  argTypes: { spacing: { control: 'select', options: [0, 1, 2, 3, 4, 5, 6, 8] } },
  render: (args) => (
    <Grid {...args}>
      <GridItem size={8}>
        <Cell>size=8</Cell>
      </GridItem>
      <GridItem size={4}>
        <Cell>size=4</Cell>
      </GridItem>
      <GridItem size={4}>
        <Cell>size=4</Cell>
      </GridItem>
      <GridItem size={8}>
        <Cell>size=8</Cell>
      </GridItem>
    </Grid>
  ),
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Responsive: Story = {
  name: 'Per breakpoint',
  render: () => (
    <Grid spacing={{ base: 2, md: 4 }}>
      {['Agenda', 'Map', 'Community', 'About'].map((name) => (
        <GridItem key={name} size={{ base: 12, sm: 6, lg: 3 }}>
          <Cell>{name}</Cell>
        </GridItem>
      ))}
    </Grid>
  ),
}

export const Offset: Story = {
  render: () => (
    <Grid>
      <GridItem size={4}>
        <Cell>size=4</Cell>
      </GridItem>
      <GridItem size={4} offset={8}>
        <Cell>offset=8</Cell>
      </GridItem>
      <GridItem size={6} offset={3}>
        <Cell>size=6 offset=3</Cell>
      </GridItem>
    </Grid>
  ),
}

export const Columns: Story = {
  render: () => (
    <Grid columns={{ base: 2, md: 4 }} spacing={3}>
      {Array.from({ length: 8 }, (_, i) => (
        <GridItem key={i}>
          <Cell>{i + 1}</Cell>
        </GridItem>
      ))}
    </Grid>
  ),
}
