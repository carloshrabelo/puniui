import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../../../components/ui/button'
import { Palette } from '../../_shared/swatches'

const meta = {
  title: 'Customization/Theme/Palette',
  component: Palette,
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Palette>

export default meta
type Story = StoryObj<typeof meta>

export const Surfaces: Story = {
  args: {
    groups: [
      {
        title: 'Page and surfaces',
        tokens: [
          ['background', 'foreground'],
          ['card', 'card-foreground'],
          ['popover', 'popover-foreground'],
          ['muted', 'muted-foreground'],
          ['accent', 'accent-foreground'],
        ],
      },
      { title: 'Lines', tokens: [['border'], ['input'], ['ring']] },
    ],
  },
}

export const Brand: Story = {
  args: {
    groups: [
      {
        title: 'Primary',
        tokens: [['primary', 'primary-foreground'], ['primary-shadow'], ['primary-ink']],
      },
      { title: 'Secondary', tokens: [['secondary', 'secondary-foreground']] },
      {
        title: 'Neutral and badge',
        tokens: [
          ['neutral', 'neutral-foreground'],
          ['badge', 'badge-foreground'],
        ],
      },
    ],
  },
}

export const Status: Story = {
  args: {
    groups: [
      { title: 'Error', tokens: [['destructive', 'destructive-foreground'], ['destructive-shadow'], ['destructive-ink']] },
      { title: 'Success', tokens: [['success', 'success-foreground'], ['success-shadow'], ['success-ink']] },
      { title: 'Warning', tokens: [['warning', 'warning-foreground'], ['warning-shadow'], ['warning-ink']] },
      { title: 'Info', tokens: [['info', 'info-foreground'], ['info-shadow'], ['info-ink']] },
    ],
  },
}

export const Colors: Story = {
  name: 'The color prop',
  args: { groups: [] },
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button>Default</Button>
      <Button color="success">Success</Button>
      <Button color="error">Error</Button>
      <Button color="warning">Warning</Button>
      <Button color="info">Info</Button>
      <Button variant="secondary" color="error">
        Secondary error
      </Button>
    </div>
  ),
}
