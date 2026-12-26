import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { ButtonGroup } from '../../../components/ui/button-group'
import { Checkbox } from '../../../components/ui/checkbox'
import { List, ListItem } from '../../../components/ui/list'
import { TextField } from '../../../components/ui/text-field'

const meta = {
  title: 'Customization/Theme/Density',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Sizes: Story = {
  render: () => (
    <div className="grid gap-6 sm:grid-cols-2">
      {(['medium', 'small'] as const).map((size) => (
        <div key={size} className="flex flex-col gap-3">
          <code className="text-xs text-muted-foreground">size="{size}"</code>
          <TextField label="Venue" size={size} defaultValue="Miradouro" />
          <Checkbox label="Only free events" size={size} defaultChecked />
          <ButtonGroup label="Event actions" size={size} variant="secondary">
            <Button>Save</Button>
            <Button>Share</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
}

export const DenseList: Story = {
  name: 'Dense list',
  render: () => (
    <div className="grid gap-6 sm:grid-cols-2">
      {[false, true].map((dense) => (
        <List key={String(dense)} framed dense={dense} subheader={dense ? 'dense' : 'default'}>
          <ListItem primary="Salsa night" secondary="Friday, 22:00" />
          <ListItem primary="Bachata workshop" secondary="Saturday, 15:00" />
          <ListItem primary="Kizomba social" secondary="Sunday, 21:00" />
        </List>
      ))}
    </div>
  ),
}
