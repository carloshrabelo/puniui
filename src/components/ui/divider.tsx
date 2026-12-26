import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type DividerProps = {
  orientation?: 'horizontal' | 'vertical'
  /** `fullWidth` (default), `inset` (starts after a list item's icon) or `middle` (margins on both sides). */
  variant?: 'fullWidth' | 'inset' | 'middle'
  /** Text in the line, e.g. "or". */
  children?: ReactNode
  /** Where the text sits on the line. */
  textAlign?: 'center' | 'left' | 'right'
  /** Only visual: hidden from screen readers (`role="presentation"`), e.g. between toolbar buttons. */
  decorative?: boolean
  className?: string
}

/** A 2px line that separates content, horizontal or vertical, optionally with text in it. */
export function Divider({
  orientation = 'horizontal',
  variant = 'fullWidth',
  children,
  textAlign = 'center',
  decorative = false,
  className,
}: DividerProps) {
  const role = decorative ? 'presentation' : 'separator'
  if (orientation === 'vertical')
    return (
      <div
        role={role}
        aria-orientation={decorative ? undefined : 'vertical'}
        className={cn('w-0.5 shrink-0 self-stretch rounded-full bg-border', variant === 'middle' && 'my-2', className)}
      />
    )
  const spacing = cn(variant === 'inset' && 'ml-14', variant === 'middle' && 'mx-4')
  if (children === undefined)
    return (
      <hr role={decorative ? 'presentation' : undefined} className={cn('m-0 h-0.5 rounded-full border-0 bg-border', spacing, className)} />
    )
  return (
    <div role={role} className={cn('flex items-center gap-3 text-sm font-bold text-muted-foreground', spacing, className)}>
      <span className={cn('h-0.5 rounded-full bg-border', textAlign === 'left' ? 'w-6' : 'flex-1')} />
      <span className="shrink-0">{children}</span>
      <span className={cn('h-0.5 rounded-full bg-border', textAlign === 'right' ? 'w-6' : 'flex-1')} />
    </div>
  )
}
