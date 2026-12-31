import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { ButtonGroupContext } from './button'

export type InputGroupProps = {
  /** Accessible name of the group, e.g. "Search events". */
  label?: string
  orientation?: 'horizontal' | 'vertical'
  /** Default size of the buttons inside; give the fields the same `size`. */
  size?: 'small' | 'medium'
  /** Takes the whole width; the fields grow to fill it. */
  fullWidth?: boolean
  /** Text fields, selects, number fields, buttons and icon buttons, side by side. */
  children: ReactNode
  className?: string
}

// The pieces touch: each 2px border overlaps the previous one, and only the outer corners stay round. Field boxes sit
// inside a wrapper (label and helper text), so the selectors also reach the box (`.rounded-xl`) one level down.
const joined = {
  horizontal: [
    'flex-row items-end',
    '[&>*:not(:first-child)]:-ml-0.5 [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none',
    '[&>*:not(:first-child)_.rounded-xl]:rounded-l-none [&>*:not(:last-child)_.rounded-xl]:rounded-r-none',
  ].join(' '),
  vertical: [
    'flex-col',
    '[&>*:not(:first-child)]:-mt-0.5 [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none',
    '[&>*:not(:first-child)_.rounded-xl]:rounded-t-none [&>*:not(:last-child)_.rounded-xl]:rounded-b-none',
  ].join(' '),
}

/**
 * Joins fields and buttons into one piece, e.g. a search field with its button or a select with a number. The buttons
 * inside are flat secondary buttons by default, the same height as the fields.
 */
export function InputGroup({ label, orientation = 'horizontal', size, fullWidth = false, children, className }: InputGroupProps) {
  return (
    <ButtonGroupContext value={{ variant: 'secondary', size, disableElevation: true }}>
      <div
        role="group"
        aria-label={label}
        className={cn(
          'inline-flex',
          joined[orientation],
          // The hovered or focused piece comes to the front, so its whole border shows.
          '[&>*]:relative [&>*:focus-within]:z-10 [&>*:hover]:z-10',
          // Field wrappers (divs) share the free space; buttons keep their width.
          '[&>div]:min-w-0 [&>div]:max-w-none',
          fullWidth ? 'flex w-full [&>div]:flex-1' : '[&>div]:w-auto',
          className,
        )}
      >
        {children}
      </div>
    </ButtonGroupContext>
  )
}
