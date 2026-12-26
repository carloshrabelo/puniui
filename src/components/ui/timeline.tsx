import { createContext, type ReactNode, useContext } from 'react'
import { cn } from '../../lib/utils'

type Position = 'right' | 'left' | 'alternate'

const TimelineContext = createContext<Position>('right')

export type TimelineProps = {
  /** Where the content goes: right of the line (default), left, or alternating. */
  position?: Position
  children: ReactNode
  className?: string
}

/** Events in order along a vertical line, e.g. the steps of a festival day. */
export function Timeline({ position = 'right', children, className }: TimelineProps) {
  return (
    <TimelineContext value={position}>
      <ol className={cn('m-0 list-none p-0', className)}>{children}</ol>
    </TimelineContext>
  )
}

const filled = {
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success text-success-foreground',
  error: 'bg-destructive text-destructive-foreground',
  warning: 'bg-warning text-warning-foreground',
  info: 'bg-info text-info-foreground',
  grey: 'bg-muted-foreground text-background',
}
const outlined = {
  primary: 'border-primary text-primary-ink',
  success: 'border-success text-success-ink',
  error: 'border-destructive text-destructive-ink',
  warning: 'border-warning text-warning-ink',
  info: 'border-info text-info-ink',
  grey: 'border-muted-foreground text-muted-foreground',
}

export type TimelineItemProps = {
  /** Text on the other side of the line, e.g. the time. */
  opposite?: ReactNode
  /** An icon in the dot, which then grows to fit it. */
  icon?: ReactNode
  color?: keyof typeof filled
  /** A filled dot (default) or a ring. */
  variant?: 'filled' | 'outlined'
  children: ReactNode
  className?: string
}

// The cells are in DOM order opposite, dot, content; `order` places them per position. With `alternate`, even items
// swap sides.
const sides = {
  right: { opposite: 'order-1 text-right', content: 'order-3' },
  left: { opposite: 'order-3 text-left', content: 'order-1 text-right' },
  alternate: {
    opposite: 'order-1 text-right [li:nth-child(even)>&]:order-3 [li:nth-child(even)>&]:text-left',
    content: 'order-3 [li:nth-child(even)>&]:order-1 [li:nth-child(even)>&]:text-right',
  },
}

/** One event of a Timeline: a dot on the line, the content on one side and `opposite` on the other. */
export function TimelineItem({ opposite, icon, color = 'primary', variant = 'filled', children, className }: TimelineItemProps) {
  const position = useContext(TimelineContext)
  const threeColumns = opposite !== undefined || position === 'alternate'
  return (
    <li
      className={cn(
        'grid gap-x-3',
        threeColumns ? 'grid-cols-[1fr_auto_1fr]' : position === 'left' ? 'grid-cols-[1fr_auto]' : 'grid-cols-[auto_1fr]',
        className,
      )}
    >
      {threeColumns && <div className={cn('pt-0.5 pb-6 text-sm text-muted-foreground', sides[position].opposite)}>{opposite}</div>}
      <div className="order-2 flex flex-col items-center">
        <span
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full',
            icon ? 'size-8' : 'mt-1 size-3.5',
            variant === 'filled' ? filled[color] : ['border-2 bg-card', outlined[color]],
          )}
        >
          {icon}
        </span>
        <span aria-hidden="true" className="my-1 w-0.5 flex-1 rounded-full bg-border [li:last-child_&]:hidden" />
      </div>
      <div className={cn('min-w-0 pb-6', icon && 'pt-1', sides[position].content)}>{children}</div>
    </li>
  )
}
