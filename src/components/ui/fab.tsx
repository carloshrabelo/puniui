import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { buttonVariants, colorVars } from './button'

export type FabProps = Omit<ComponentProps<'button'>, 'color' | 'children'> & {
  /** Accessible name and tooltip of a round button; the visible text of an extended one. Include what the badge says. */
  label: string
  icon: ReactNode
  /** Round with only the icon (default), or a pill with the icon and the label. */
  variant?: 'circular' | 'extended'
  /** `default` is the white secondary look; the others fill the button with the colour. */
  color?: 'default' | keyof typeof colorVars
  size?: 'small' | 'medium' | 'large'
  /** A small counter on the corner, e.g. how many filters are on. Decorative: say it in `label` too. */
  badge?: ReactNode
}

const circular = { small: 'size-10 p-0', medium: 'size-14 p-0', large: 'size-16 p-0' }
const extended = { small: 'h-10 px-4 text-xs', medium: 'h-12 px-5 text-sm', large: 'h-14 px-6 text-base' }

/**
 * Floating action button: the main action of a screen, in a round 3D button with a soft shadow, since it floats over
 * the content. Place it yourself (e.g. `fixed`), or let FabBar do it.
 */
export function Fab({
  label,
  icon,
  variant = 'circular',
  color = 'primary',
  size = 'medium',
  badge,
  type = 'button',
  className,
  ...props
}: FabProps) {
  const round = variant === 'circular'
  const plain = color === 'default'
  return (
    <button
      type={type}
      aria-label={round ? label : undefined}
      title={round ? label : undefined}
      className={cn(
        buttonVariants({ variant: plain ? 'secondary' : 'primary', color: plain ? undefined : color }),
        'rounded-full',
        plain
          ? 'shadow-[0_4px_0_var(--border),0_8px_20px_rgb(0_0_0/0.18)]'
          : 'shadow-[0_4px_0_var(--btn-shadow,var(--primary-shadow)),0_8px_20px_rgb(0_0_0/0.25)]',
        round ? circular[size] : extended[size],
        className,
      )}
      {...props}
    >
      <span className="inline-flex shrink-0">{icon}</span>
      {!round && label}
      {badge !== undefined && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-card bg-badge px-1 text-xs font-extrabold text-badge-foreground tabular-nums"
        >
          {badge}
        </span>
      )}
    </button>
  )
}
