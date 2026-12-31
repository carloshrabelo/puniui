import type { Meta, StoryObj } from '@storybook/react-vite'
import { Aura } from '../../../components/ui/aura'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Chip } from '../../../components/ui/chip'
import { CheckIcon } from '../../../components/ui/icons'

const variants = ['single', 'dual', 'rainbow', 'holo', 'gold', 'silver', 'glow'] as const
const colors = ['primary', 'badge', 'success', 'warning', 'info', 'error'] as const

const meta = {
  title: 'Components/Utils/Aura',
  component: Aura,
  tags: ['beta', 'new'],
  args: { variant: 'single', color: 'primary', halo: true, length: 0.375, size: 'medium', duration: 6, paused: false },
  argTypes: {
    variant: { control: 'select', options: variants },
    color: { control: 'inline-radio', options: colors },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    length: { control: { type: 'range', min: 0.05, max: 1, step: 0.05 } },
    duration: { control: { type: 'range', min: 1, max: 20, step: 1 } },
  },
  render: (args) => (
    <div className="p-6">
      <Aura {...args} className="max-w-sm rounded-2xl">
        <Card>This card has an aura.</Card>
      </Aura>
    </div>
  ),
} satisfies Meta<typeof Aura>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-10 p-6 sm:grid-cols-3">
      {variants.map((variant) => (
        <Aura key={variant} variant={variant} className="rounded-2xl">
          <Card className="text-sm font-bold">{variant}</Card>
        </Aura>
      ))}
    </div>
  ),
}

export const WithoutHalo: Story = {
  name: 'On the border only',
  render: () => (
    <div className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-3">
      {variants.map((variant) => (
        <Aura key={variant} halo={false} variant={variant} className="rounded-2xl">
          <Card className="text-sm font-bold">{variant}</Card>
        </Aura>
      ))}
    </div>
  ),
}

export const Colours: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-10 p-6 sm:grid-cols-3">
      {colors.map((color) => (
        <Aura key={color} variant="dual" color={color} className="rounded-2xl">
          <Card className="text-sm font-bold">{color}</Card>
        </Aura>
      ))}
    </div>
  ),
}

/** The padding covers the button's 3D base, so the light goes around it too. */
export const OnAButton: Story = {
  name: 'On a button',
  render: () => (
    <div className="flex flex-wrap gap-10 p-6">
      <Aura variant="rainbow" className="inline-flex rounded-2xl pb-1">
        <Button variant="secondary">Get tickets</Button>
      </Aura>
      <Aura halo={false} color="badge" length={0.35} duration={3} className="inline-flex rounded-2xl">
        <Button variant="secondary">Live now</Button>
      </Aura>
      <Aura variant="glow" className="inline-flex rounded-2xl pb-1">
        <Button>Join the class</Button>
      </Aura>
    </div>
  ),
}

export const Pricing: Story = {
  name: 'Around a pricing card',
  render: () => (
    <div className="p-6">
      <Aura variant="rainbow" className="max-w-sm rounded-2xl">
        <Card as="article" className="flex flex-col gap-4 p-6">
          <div>
            <Chip>Most popular</Chip>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="m-0 text-2xl font-bold">Festival pass</h3>
            <span className="text-lg font-bold">€89</span>
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {['Every workshop, all levels', 'The three social nights', 'Opening show'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon className="size-4 text-success-ink" />
                {item}
              </li>
            ))}
          </ul>
          <Button fullWidth>Buy the pass</Button>
        </Card>
      </Aura>
    </div>
  ),
}
