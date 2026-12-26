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
const joined = {
  horizontal: 'flex-row [&>*:not(:first-child)]:-ml-0.5 [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none',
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
          fullWidth && 'flex w-full [&>*]:flex-1',
          className,
        )}
      >
        {children}
      </div>
    </ButtonGroupContext>
  )
}
