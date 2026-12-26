import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { buttonVariants, colorVars } from './button'

export type FabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'children'> & {
  /** Accessible name and tooltip of a round button; the visible text of an extended one. */
  label: string
  icon: ReactNode
  /** Round with only the icon (default), or a pill with the icon and the label. */
  variant?: 'circular' | 'extended'
  /** `default` is the white secondary look; the others fill the button with the colour. */
  color?: 'default' | keyof typeof colorVars
  size?: 'small' | 'medium' | 'large'
}

const circular = { small: 'size-10 p-0', medium: 'size-14 p-0', large: 'size-16 p-0' }
const extended = { small: 'h-10 px-4 text-xs', medium: 'h-12 px-5 text-sm', large: 'h-14 px-6 text-base' }

/** Floating action button: the main action of a screen, in a round 3D button. Place it yourself (e.g. `fixed`). */
export function Fab({
  label,
  icon,
  variant = 'circular',
  color = 'primary',
  size = 'medium',
  type = 'button',
  className,
  ...props
}: FabProps) {
  const round = variant === 'circular'
  return (
    <button
      type={type}
      aria-label={round ? label : undefined}
      title={round ? label : undefined}
      className={cn(
        buttonVariants({ variant: color === 'default' ? 'secondary' : 'primary', color: color === 'default' ? undefined : color }),
        'rounded-full',
        round ? circular[size] : extended[size],
        className,
      )}
      {...props}
    >
      <span className="inline-flex shrink-0">{icon}</span>
      {!round && label}
    </button>
  )
}
