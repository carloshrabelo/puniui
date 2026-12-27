import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { type ButtonGroupDefaults, ButtonGroupContext } from './button'

export type ButtonGroupProps = ButtonGroupDefaults & {
  /** Accessible name of the group. */
  label: string
  orientation?: 'horizontal' | 'vertical'
  /** The group takes the whole width, shared equally by its buttons. */
  fullWidth?: boolean
  className?: string
  /** Buttons and icon buttons. */
  children: ReactNode
}

// The buttons touch: inner corners square, and each 2px border overlaps the previous one. The `:not()` selectors
// outweigh the buttons' own corner classes. Vertically, only the last button keeps the 3D base.
// On a narrow screen a horizontal group scrolls sideways inside itself (snapping to a button) instead of widening the
// page; the padding, taken back by the negative margin, leaves room for the 3D base and the focus ring.
const joined = {
  horizontal:
    'max-w-[calc(100%+0.5rem)] -m-1 snap-x snap-proximity overflow-x-auto p-1 [scrollbar-width:thin] [&>*]:shrink-0 [&>*]:snap-start flex-row [&>*:not(:first-child)]:-ml-0.5 [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none',
  vertical:
    'flex-col [&>*:not(:first-child)]:-mt-0.5 [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:not(:last-child)]:shadow-none [&>*:not(:last-child)]:active:translate-y-0',
}

/**
 * Related buttons joined in one block. `variant`, `color`, `size`, `disableElevation` and `disabled` become the default
 * of every button inside (secondary by default).
 */
export function ButtonGroup({
  label,
  orientation = 'horizontal',
  fullWidth = false,
  variant = 'secondary',
  color,
  size,
  disableElevation,
  disabled,
  className,
  children,
}: ButtonGroupProps) {
  return (
    <ButtonGroupContext value={{ variant, color, size, disableElevation, disabled }}>
      <div
        role="group"
        aria-label={label}
        className={cn(
          'inline-flex [&>*:focus-visible]:z-10 [&>*:hover]:z-10',
          joined[orientation],
          fullWidth && 'flex [&>*]:flex-1',
          fullWidth && (orientation === 'horizontal' ? 'w-[calc(100%+0.5rem)]' : 'w-full'),
          className,
        )}
      >
        {children}
      </div>
    </ButtonGroupContext>
  )
}
