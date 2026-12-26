import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '../../lib/utils'
import { useClickAway } from './click-away-listener'
import { type Placement, Popper } from './popper'

export type PopoverProps = {
  open: boolean
  /** Called on Esc and on a press outside (not on the anchor, which usually toggles it itself). */
  onClose: () => void
  /** The element it opens next to, usually the button that opened it. */
  anchorEl: HTMLElement | null
  placement?: Placement
  offset?: number
  /** Accessible name of the popover (it is a non-modal `dialog`). */
  label?: string
  children: ReactNode
  id?: string
  className?: string
}

/**
 * A floating panel next to the element that opened it, e.g. a small form or details. The focus moves into it on open
 * and back to the anchor on close. Esc or a press outside closes it. For a list of options, use a menu instead.
 */
export function Popover({ open, onClose, anchorEl, placement = 'bottom-start', offset = 8, label, children, id, className }: PopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useClickAway(panelRef, onClose, { enabled: open, ignore: [anchorEl] })
  // Always the latest onClose: an inline callback must not re-run the focus effect on every render.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    // The focus goes to the first field or button inside, or to the panel itself.
    const frame = requestAnimationFrame(() => {
      const panel = panelRef.current
      if (!panel || panel.contains(document.activeElement)) return
      const first = panel.querySelector<HTMLElement>('input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])')
      ;(first ?? panel).focus()
    })
    return () => {
      document.removeEventListener('keydown', onKey)
      cancelAnimationFrame(frame)
      // Back to the anchor, unless the focus already went somewhere else on purpose.
      const active = document.activeElement
      if (!active || active === document.body || panelRef.current?.contains(active)) anchorEl?.focus()
    }
  }, [open, anchorEl])

  return (
    <Popper open={open} anchorEl={anchorEl} placement={placement} offset={offset} ref={panelRef} id={id} role="dialog">
      <div
        aria-label={label}
        tabIndex={-1}
        className={cn(
          'max-w-[calc(100vw-1rem)] rounded-2xl border-2 border-b-4 border-border bg-popover p-4 text-popover-foreground shadow-md outline-none',
          className,
        )}
      >
        {children}
      </div>
    </Popper>
  )
}
