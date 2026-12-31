import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { Button, type ButtonProps } from './button'
import { ButtonGroup } from './button-group'
import { type MenuAction, MenuPopup, useOutsideClose } from './menu'
import { useLabelTooltip } from './tooltip'

export type SplitButtonProps = {
  /** Text of the main action. */
  label: string
  /** The main action. */
  onClick?: () => void
  /** The other actions, in the menu behind the arrow. */
  items: readonly MenuAction[]
  /** Accessible name of the arrow button. */
  menuLabel?: string
  icon?: ReactNode
  variant?: 'primary' | 'secondary'
  color?: ButtonProps['color']
  size?: ButtonProps['size']
  disabled?: boolean
  /** The menu's edge that lines up with the button. */
  align?: 'start' | 'end'
  className?: string
}

/**
 * A main action with an arrow beside it that opens related actions, e.g. "Save" with "Save as draft". The arrow opens
 * the menu like Menu does: Enter, Space or ↓ on the first item, ↑ on the last.
 */
export function SplitButton({
  label,
  onClick,
  items,
  menuLabel = 'More options',
  icon,
  variant = 'primary',
  color,
  size,
  disabled,
  align = 'end',
  className,
}: SplitButtonProps) {
  const [open, setOpen] = useState<false | 'first' | 'last'>(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const arrowRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  useOutsideClose(!!open, rootRef, () => setOpen(false))

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) arrowRef.current?.focus()
  }

  const arrow = useLabelTooltip(menuLabel, {
    disabled,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(event.key === 'ArrowUp' ? 'last' : 'first')
      }
    },
  })

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      <ButtonGroup label={label} variant={variant} color={color} size={size} disabled={disabled}>
        <Button startIcon={icon} onClick={onClick}>
          {label}
        </Button>
        <Button
          ref={arrowRef}
          id={`${id}-arrow`}
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={!!open}
          aria-controls={open ? `${id}-menu` : undefined}
          onClick={() => setOpen(open ? false : 'first')}
          {...arrow.props}
          className={size === 'small' ? 'px-2' : 'px-2.5'}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn('size-4 transition-transform motion-reduce:transition-none', open && 'rotate-180')}
          >
            <path d="M5 9l7 7 7-7" />
          </svg>
          {arrow.tooltip}
        </Button>
      </ButtonGroup>
      {open && <MenuPopup id={`${id}-menu`} labelledBy={`${id}-arrow`} items={items} initialFocus={open} onClose={close} align={align} />}
    </div>
  )
}
