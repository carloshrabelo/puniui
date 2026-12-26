import { type KeyboardEvent, useId, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { type MenuAction, MenuPopup, useOutsideClose } from './menu'

export type MenubarMenu = { label: string; items: readonly MenuAction[] }

export type MenubarProps = {
  /** Accessible name of the bar. */
  label: string
  menus: readonly MenubarMenu[]
  className?: string
}

/**
 * A row of menus, as in a desktop app ("File", "Edit", "View"). One Tab stop: ← and → move along the bar, ↓, Enter or
 * Space open a menu. With a menu open, ← and → open the next one; hovering another title switches to it.
 */
export function Menubar({ label, menus, className }: MenubarProps) {
  const [focused, setFocused] = useState(0)
  const [open, setOpen] = useState<{ index: number; focus: 'first' | 'last' } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const id = useId()
  useOutsideClose(open !== null, rootRef, () => setOpen(null))

  const titles = () => [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[data-menubar-item]') ?? [])]
  const move = (index: number, keepOpen: boolean) => {
    const next = (index + menus.length) % menus.length
    setFocused(next)
    if (keepOpen) setOpen({ index: next, focus: 'first' })
    else titles()[next]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const key = event.key
    if (key === 'ArrowRight' || key === 'ArrowLeft') move(index + (key === 'ArrowRight' ? 1 : -1), false)
    else if (key === 'Home') move(0, false)
    else if (key === 'End') move(menus.length - 1, false)
    else if (key === 'ArrowDown' || key === 'Enter' || key === ' ') setOpen({ index, focus: 'first' })
    else if (key === 'ArrowUp') setOpen({ index, focus: 'last' })
    else return
    event.preventDefault()
  }

  return (
    <div
      ref={rootRef}
      role="menubar"
      aria-label={label}
      className={cn('relative inline-flex items-center gap-1 rounded-2xl border-2 border-b-4 border-border bg-card p-1', className)}
    >
      {menus.map((menu, index) => {
        const isOpen = open?.index === index
        return (
          <div key={menu.label} className="relative">
            <button
              id={`${id}-${index}`}
              data-menubar-item
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              tabIndex={index === focused ? 0 : -1}
              onFocus={() => setFocused(index)}
              onClick={() => setOpen(isOpen ? null : { index, focus: 'first' })}
              onMouseEnter={() => open && !isOpen && setOpen({ index, focus: 'first' })}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center rounded-xl px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                isOpen ? 'bg-primary/15 text-primary-ink' : 'text-foreground hover:bg-accent',
              )}
            >
              {menu.label}
            </button>
            {isOpen && (
              <MenuPopup
                key={`${index}-${open.focus}`}
                id={`${id}-${index}-menu`}
                labelledBy={`${id}-${index}`}
                items={menu.items}
                initialFocus={open.focus}
                className="mt-2"
                onClose={(refocus) => {
                  setOpen(null)
                  if (refocus) titles()[index]?.focus()
                }}
                onHorizontal={(direction) => move(index + direction, true)}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
