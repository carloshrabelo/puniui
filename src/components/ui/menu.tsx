import { type KeyboardEvent, type ReactNode, type RefObject, useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { Button, type ButtonProps, IconButton } from './button'
import { MenuItem, MenuList } from './menu-list'

export type MenuAction =
  | {
      label: string
      icon?: ReactNode
      onSelect?: () => void
      disabled?: boolean
      /** A key hint shown on the right, e.g. "⌘C". Decorative: set up the shortcut yourself. */
      shortcut?: string
      /** A check item (`menuitemcheckbox`): shows a check when true. */
      checked?: boolean
      /** Red text, for destructive actions. */
      danger?: boolean
    }
  | { type: 'divider' }

const isDivider = (item: MenuAction): item is { type: 'divider' } => 'type' in item

export type MenuPopupProps = {
  id: string
  /** Id of the element that names the menu (its button). */
  labelledBy: string
  items: readonly MenuAction[]
  /** Which item takes the focus when the menu opens. */
  initialFocus?: 'first' | 'last'
  /** Closes the menu; `refocus` puts the focus back on its button (after Esc or picking an item). */
  onClose: (refocus: boolean) => void
  /** ← and → inside the menu, for a menubar to move to the next menu. */
  onHorizontal?: (direction: -1 | 1) => void
  align?: 'start' | 'end'
  className?: string
}

/**
 * The open menu: a list of `menuitem`s with roving focus. ↑/↓ move (wrapping), Home/End jump, typing a letter jumps to
 * an item, Enter or Space picks, Esc closes. Menu and Menubar use it.
 */
export function MenuPopup({
  id,
  labelledBy,
  items,
  initialFocus = 'first',
  onClose,
  onHorizontal,
  align = 'start',
  className,
}: MenuPopupProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const enabledItems = () => [...(listRef.current?.querySelectorAll<HTMLElement>('[data-menuitem]:not([aria-disabled])') ?? [])]

  useEffect(() => {
    const all = enabledItems()
    ;(initialFocus === 'last' ? all[all.length - 1] : all[0])?.focus()
  }, [initialFocus])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const all = enabledItems()
    const at = all.indexOf(document.activeElement as HTMLElement)
    const focus = (index: number) => all[(index + all.length) % all.length]?.focus()
    const key = event.key
    if (key === 'ArrowDown') focus(at + 1)
    else if (key === 'ArrowUp') focus(at - 1)
    else if (key === 'Home') focus(0)
    else if (key === 'End') focus(all.length - 1)
    else if (key === 'Escape') onClose(true)
    else if (key === 'Tab') return onClose(false)
    else if ((key === 'ArrowLeft' || key === 'ArrowRight') && onHorizontal) onHorizontal(key === 'ArrowLeft' ? -1 : 1)
    else if (key === 'Enter' || key === ' ') (document.activeElement as HTMLElement | null)?.click()
    else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Typing a letter jumps to the next item that starts with it.
      const letter = key.toLowerCase()
      const order = [...all.slice(at + 1), ...all.slice(0, at + 1)]
      order.find((item) => item.textContent?.trim().toLowerCase().startsWith(letter))?.focus()
    } else return
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    // The holder places the list and listens to its keys (MenuList takes no ref).
    <div
      ref={listRef}
      onKeyDown={onKeyDown}
      className={cn('absolute top-full z-30 mt-1 w-max min-w-48', align === 'end' ? 'right-0' : 'left-0', className)}
    >
      <MenuList id={id} role="menu" aria-labelledby={labelledBy} floating={false}>
        {items.map((item, index) =>
          isDivider(item) ? (
            <li key={`divider-${index}`} role="separator" className="mx-1 my-1 h-0.5 rounded-full bg-border" />
          ) : (
            <MenuItem
              key={item.label}
              data-menuitem
              role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={item.checked}
              aria-selected={undefined}
              tabIndex={-1}
              disabled={item.disabled}
              chosen={item.checked}
              icon={item.icon}
              onSelect={() => {
                item.onSelect?.()
                onClose(true)
              }}
              onMouseEnter={(event) => !item.disabled && event.currentTarget.focus()}
              className={cn('outline-none focus:bg-accent', item.checked && 'text-foreground', item.danger && 'text-destructive-ink')}
            >
              <span className="flex items-center justify-between gap-6">
                {item.label}
                {item.shortcut && <kbd className="font-sans text-xs font-semibold text-muted-foreground">{item.shortcut}</kbd>}
              </span>
            </MenuItem>
          ),
        )}
      </MenuList>
    </div>
  )
}

/** Closes when a pointer goes down outside `ref`. */
export function useOutsideClose(open: boolean, ref: RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  })
}

export type MenuProps = {
  /** Text of the button, or its accessible name with `icon` alone. */
  label: string
  items: readonly MenuAction[]
  /** With `iconOnly`, an icon button; otherwise an icon before the text. */
  icon?: ReactNode
  iconOnly?: boolean
  /** Look of the button. */
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  /** The menu's edge that lines up with the button. */
  align?: 'start' | 'end'
  className?: string
}

/**
 * A button that opens a list of actions. Enter, Space or ↓ open it on the first item, ↑ on the last. Esc, a click
 * outside or picking an item close it.
 */
export function Menu({ label, items, icon, iconOnly = false, variant = 'secondary', size, align = 'start', className }: MenuProps) {
  const [open, setOpen] = useState<false | 'first' | 'last'>(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const buttonId = `${id}-button`
  useOutsideClose(!!open, rootRef, () => setOpen(false))

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }
  const trigger = {
    id: buttonId,
    ref: buttonRef,
    'aria-haspopup': 'menu' as const,
    'aria-expanded': !!open,
    'aria-controls': open ? `${id}-menu` : undefined,
    onClick: () => setOpen(open ? false : 'first'),
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(event.key === 'ArrowUp' ? 'last' : 'first')
      }
    },
  }

  const caret = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-4 transition-transform', open && 'rotate-180')}
    >
      <path d="M5 9l7 7 7-7" />
    </svg>
  )

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      {iconOnly && icon ? (
        <IconButton {...trigger} label={label} icon={icon} variant={variant === 'secondary' ? 'tool' : variant} size={size} />
      ) : (
        <Button {...trigger} variant={variant} size={size} startIcon={icon} endIcon={caret}>
          {label}
        </Button>
      )}
      {open && <MenuPopup id={`${id}-menu`} labelledBy={buttonId} items={items} initialFocus={open} onClose={close} align={align} />}
    </div>
  )
}
