import { CalendarPlusIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { AppBar, AppBarTitle } from '../../../components/ui/app-bar'
import { Button } from '../../../components/ui/button'

const meta = {
  title: 'Components/Surfaces/App Bar',
  component: AppBar,
  subcomponents: { AppBarTitle },
  tags: ['beta'],
  args: { sticky: false },
} satisfies Meta<typeof AppBar>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <AppBar {...args}>
      <AppBarTitle title="Lisbon Dance" page="Community" />
    </AppBar>
  ),
}

export const WithAction: Story = {
  render: (args) => (
    <AppBar {...args}>
      <AppBarTitle title="Lisbon Dance" page="Agenda" />
      <Button size="small" startIcon={<CalendarPlusIcon weight="duotone" className="size-5" />}>
        Create event
      </Button>
    </AppBar>
  ),
}
