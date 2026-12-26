import type { Meta, StoryObj } from '@storybook/react-vite'
import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { colorVars } from '../../../components/ui/button'
import { cn } from '../../../lib/utils'

// The example component of the page, written as a PuniUI component would be.
const statVariants = cva('flex flex-col gap-1 rounded-2xl border-2 border-b-4 p-4', {
  variants: {
    variant: {
      outlined: 'border-border bg-card text-card-foreground',
      filled:
        'border-[color:var(--btn-shadow,var(--primary-shadow))] bg-[color:var(--btn,var(--primary))] text-[color:var(--btn-fg,var(--primary-foreground))]',
    },
    color: colorVars,
  },
  defaultVariants: { variant: 'outlined' },
})

type StatProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof statVariants> & {
    label: string
    value: string
  }

function Stat({ label, value, variant, color, className, ...props }: StatProps) {
  return (
    <div className={cn(statVariants({ variant, color }), className)} {...props}>
      <span
        className={cn('text-xs font-extrabold tracking-widest uppercase', variant === 'filled' ? 'opacity-80' : 'text-muted-foreground')}
      >
        {label}
      </span>
      <span className={cn('font-display text-3xl font-bold', variant !== 'filled' && 'text-[color:var(--btn-ink,var(--foreground))]')}>
        {value}
      </span>
    </div>
  )
}

const meta = {
  title: 'Customization/Theme/Creating themed components',
  component: Stat,
  tags: ['beta'],
  args: { label: 'Going', value: '48', variant: 'outlined' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outlined', 'filled'] },
    color: { control: 'inline-radio', options: [undefined, 'primary', 'success', 'error', 'warning', 'info'] },
  },
} satisfies Meta<typeof Stat>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="grid gap-3 sm:grid-cols-4">
      <Stat label="Events" value="12" />
      <Stat label="Going" value="48" color="success" />
      <Stat label="Saved" value="7" variant="filled" />
      <Stat label="Full" value="3" variant="filled" color="warning" />
    </div>
  ),
}
