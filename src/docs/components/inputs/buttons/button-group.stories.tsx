import { CaretDownIcon, ListBulletsIcon, MapTrifoldIcon, SquaresFourIcon } from '@phosphor-icons/react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, IconButton } from '../../../../components/ui/button'
import { ButtonGroup } from '../../../../components/ui/button-group'

const meta = {
  title: 'Components/Inputs/Buttons/Button Group',
  component: ButtonGroup,
  tags: ['beta'],
  args: {
    label: 'Period',
    variant: 'secondary',
    size: 'medium',
    orientation: 'horizontal',
    fullWidth: false,
    disabled: false,
    children: null,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'tool'] },
    color: { control: 'inline-radio', options: [undefined, 'primary', 'success', 'error', 'warning', 'info'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Today</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {(['secondary', 'primary', 'tool', 'ghost'] as const).map((variant) => (
        <ButtonGroup key={variant} label={variant} variant={variant}>
          <Button>One</Button>
          <Button>Two</Button>
          <Button>Three</Button>
        </ButtonGroup>
      ))}
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <ButtonGroup label="Actions" orientation="vertical">
      <Button>Edit</Button>
      <Button>Duplicate</Button>
      <Button color="error">Delete</Button>
    </ButtonGroup>
  ),
}

export const Split: Story = {
  name: 'Split button',
  render: () => (
    <ButtonGroup label="Publish" variant="primary">
      <Button>Publish</Button>
      <IconButton label="More publishing options" icon={<CaretDownIcon weight="bold" className="size-5" />} aria-haspopup="menu" />
    </ButtonGroup>
  ),
}

export const Icons: Story = {
  name: 'Icon buttons',
  render: () => (
    <ButtonGroup label="View" variant="tool">
      <IconButton label="List" icon={<ListBulletsIcon weight="bold" className="size-5" />} aria-pressed />
      <IconButton label="Grid" icon={<SquaresFourIcon weight="bold" className="size-5" />} aria-pressed={false} />
      <IconButton label="Map" icon={<MapTrifoldIcon weight="bold" className="size-5" />} aria-pressed={false} />
    </ButtonGroup>
  ),
}

export const FullWidth: Story = { args: { fullWidth: true } }
