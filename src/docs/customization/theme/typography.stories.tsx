import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from '../../../components/ui/typography'

const variants = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2', 'caption', 'overline'] as const

const meta = {
  title: 'Customization/Theme/Typography',
  component: Typography,
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Typography>

export default meta
type Story = StoryObj<typeof meta>

export const Fonts: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl border-2 border-border bg-card p-4">
        <p className="m-0 text-xs text-muted-foreground">font-display · Fredoka</p>
        <p className="m-0 font-display text-3xl font-bold">Salsa tonight</p>
        <p className="m-0 font-display text-base font-medium">Headings, titles and big numbers</p>
      </div>
      <div className="rounded-2xl border-2 border-border bg-card p-4">
        <p className="m-0 text-xs text-muted-foreground">font-sans · Nunito</p>
        <p className="m-0 font-sans text-3xl font-bold">Salsa tonight</p>
        <p className="m-0 font-sans text-base">Everything else, at semibold by default</p>
      </div>
    </div>
  ),
}

export const Scale: Story = {
  name: 'Variants',
  render: () => (
    <div className="flex flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
          <code className="text-xs text-muted-foreground">{variant}</code>
          <Typography variant={variant}>Doors open at 22:00</Typography>
        </div>
      ))}
    </div>
  ),
}

export const Weights: Story = {
  render: () => (
    <div className="flex flex-col gap-1">
      {(
        [
          ['font-medium', '500'],
          ['font-semibold', '600, body text'],
          ['font-bold', '700, labels and buttons'],
          ['font-extrabold', '800, overlines'],
        ] as const
      ).map(([cls, note]) => (
        <p key={cls} className={`m-0 text-lg ${cls}`}>
          {cls} <span className="text-sm font-semibold text-muted-foreground">({note})</span>
        </p>
      ))}
    </div>
  ),
}
