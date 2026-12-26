import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

const dot = cva(
  'pointer-events-none absolute z-10 inline-flex items-center justify-center rounded-full border-2 border-card font-extrabold tabular-nums transition-transform duration-200 motion-reduce:transition-none',
  {
    variants: {
      color: {
        default: 'bg-badge text-badge-foreground',
        primary: 'bg-primary text-primary-foreground',
        success: 'bg-success text-success-foreground',
        error: 'bg-destructive text-destructive-foreground',
        warning: 'bg-warning text-warning-foreground',
        info: 'bg-info text-info-foreground',
      },
      variant: { standard: 'h-5 min-w-5 px-1 text-[0.6875rem] leading-none', dot: 'size-3' },
      vertical: { top: '-top-1', bottom: '-bottom-1' },
      horizontal: { right: '-right-1', left: '-left-1' },
    },
    defaultVariants: { color: 'default', variant: 'standard', vertical: 'top', horizontal: 'right' },
  },
)

export type BadgeProps = {
  /** The element the badge sits on, e.g. an icon button. */
  children: ReactNode
  /** Number or short text. Numbers above `max` show as "99+". */
  content?: ReactNode
  max?: number
  /** Shows the badge when `content` is 0. */
  showZero?: boolean
  /** Hides the badge (it shrinks away). */
  invisible?: boolean
  /** A small dot instead of the content, e.g. "something new". */
  variant?: 'standard' | 'dot'
  color?: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info'
  /** Corner it sits on. */
  anchor?: { vertical?: 'top' | 'bottom'; horizontal?: 'right' | 'left' }
  className?: string
}

/**
 * A counter or a dot on the corner of an element. It is decorative (aria-hidden): say the same in the element's
 * accessible name, e.g. "Notifications (4 new)".
 */
export function Badge({
  children,
  content,
  max = 99,
  showZero = false,
  invisible = false,
  variant = 'standard',
  color,
  anchor,
  className,
}: BadgeProps) {
  const hidden = invisible || (variant === 'standard' && (content === undefined || content === null || (content === 0 && !showZero)))
  const text = typeof content === 'number' && content > max ? `${max}+` : content
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {children}
      <span
        aria-hidden="true"
        className={cn(dot({ color, variant, vertical: anchor?.vertical, horizontal: anchor?.horizontal }), hidden && 'scale-0')}
      >
        {variant === 'standard' && text}
      </span>
    </span>
  )
}
