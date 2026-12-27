import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from '../../../components/ui/typography'

const variants = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2', 'caption', 'overline'] as const

const meta = {
  title: 'Components/Data display/Typography',
  component: Typography,
  tags: ['beta'],
  args: { variant: 'h3', color: 'inherit', align: 'inherit', children: 'Dance in Lisbon tonight' },
  argTypes: {
    variant: { control: 'select', options: variants },
    color: { control: 'inline-radio', options: ['inherit', 'default', 'muted', 'primary', 'success', 'error', 'warning', 'info'] },
    align: { control: 'inline-radio', options: ['inherit', 'left', 'center', 'right', 'justify'] },
  },
} satisfies Meta<typeof Typography>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Scale: Story = {
  name: 'Variants',
  render: () => (
    <div className="flex flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="grid grid-cols-1 items-baseline gap-1 sm:grid-cols-[6rem_1fr] sm:gap-4">
          <code className="text-xs text-muted-foreground">{variant}</code>
          <Typography variant={variant}>Salsa night at the Miradouro</Typography>
        </div>
      ))}
    </div>
  ),
}

export const Colors: Story = {
  name: 'Colours',
  render: () => (
    <div className="flex flex-col gap-1">
      {(['default', 'muted', 'primary', 'success', 'error', 'warning', 'info'] as const).map((color) => (
        <Typography key={color} variant="body1" color={color}>
          {color}: Doors open at 22:00
        </Typography>
      ))}
    </div>
  ),
}

export const Semantics: Story = {
  name: 'Look and element',
  render: () => (
    <div className="flex flex-col">
      <Typography variant="overline" color="primary">
        This week
      </Typography>
      <Typography variant="h4" as="h2" gutterBottom>
        An h2 that looks like h4
      </Typography>
      <Typography variant="body2" color="muted" noWrap className="max-w-xs">
        A long description cut with an ellipsis when it does not fit on one line, with noWrap.
      </Typography>
    </div>
  ),
}
