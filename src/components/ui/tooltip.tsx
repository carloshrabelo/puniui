import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type TooltipProps = {
  /** Tooltip text. The element inside must already have the same text as its accessible name. */
  label: string
  children: ReactNode
  /** Side the tooltip opens on, and its horizontal alignment. */
  side?: 'top' | 'bottom'
  align?: 'start' | 'end'
  className?: string
}

/**
 * Tooltip that shows right away on hover or keyboard focus (the native `title` is slow and easy to miss). It is only
 * visual (aria-hidden): the accessible name stays on the control itself.
 */
export function Tooltip({ label, children, side = 'top', align = 'end', className }: TooltipProps) {
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute z-20 rounded-lg bg-foreground px-2 py-1 text-xs font-bold w-max max-w-[min(16rem,calc(100vw-2rem))] text-background opacity-0 transition-opacity delay-150 group-focus-within/tooltip:opacity-100 group-hover/tooltip:opacity-100',
          side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1',
          align === 'end' ? 'right-0' : 'left-0',
        )}
      >
        {label}
      </span>
    </span>
  )
}
