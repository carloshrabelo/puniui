import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { CheckIcon } from './icons'

export type MenuListProps = HTMLAttributes<HTMLUListElement> & {
  /** Opens under its positioned (`relative`) parent, at full width. Turn it off to place the list yourself. */
  floating?: boolean
}

/**
 * The list of options that Select and Autocomplete open: a `listbox` in a floating panel, at most 288px tall, that
 * scrolls. The focus stays on the control, which points at the active option with `aria-activedescendant`.
 */
export function MenuList({ floating = true, className, ...props }: MenuListProps) {
  return (
    <ul
      role="listbox"
      className={cn(
        'm-0 max-h-72 list-none overflow-y-auto rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md',
        floating && 'absolute top-full left-0 z-30 mt-1 w-full',
        className,
      )}
      {...props}
    />
  )
}

export type MenuItemProps = Omit<LiHTMLAttributes<HTMLLIElement>, 'onSelect'> & {
  /** Under the pointer or the arrow keys (`aria-selected`). */
  active?: boolean
  /** The current value: bold, in primary, with a check. */
  chosen?: boolean
  disabled?: boolean
  icon?: ReactNode
  onSelect?: () => void
}

/** One option of a MenuList. A mousedown on it does not take the focus from the control, so the list stays open. */
export function MenuItem({
  active = false,
  chosen = false,
  disabled = false,
  icon,
  onSelect,
  className,
  children,
  ...props
}: MenuItemProps) {
  return (
    <li
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-chosen={chosen || undefined}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => !disabled && onSelect?.()}
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm aria-selected:bg-accent',
        chosen && 'font-bold text-primary-ink',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {chosen && <CheckIcon className="size-4 shrink-0" />}
    </li>
  )
}
