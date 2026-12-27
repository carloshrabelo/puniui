import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '../../lib/utils'
import { useClickAway } from '../../hooks/use-click-away'
import { useHotkey } from '../../hooks/use-hotkey'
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

  // preventDefault: Esc closes only the popover, not a dialog it was opened from.
  useHotkey('escape', () => onCloseRef.current(), { enabled: open, enableInFields: true })

  useEffect(() => {
    if (!open) return
    // The focus goes to the first field or button inside, or to the panel itself. The Popper's portal can still be
    // empty in the first frame, so it tries again for a few frames.
    let frame = 0
    let tries = 0
    const focusInside = () => {
      const panel = panelRef.current
      if (!panel) {
        if (++tries < 10) frame = requestAnimationFrame(focusInside)
        return
      }
      if (panel.contains(document.activeElement)) return
      const first = panel.querySelector<HTMLElement>('input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])')
      const target = first ?? panel.querySelector<HTMLElement>('[tabindex="-1"]') ?? panel
      target.focus()
    }
    frame = requestAnimationFrame(focusInside)
    return () => {
      cancelAnimationFrame(frame)
      // Back to the anchor, unless the focus already went somewhere else on purpose.
      const active = document.activeElement
      if (!active || active === document.body || panelRef.current?.contains(active)) anchorEl?.focus()
    }
  }, [open, anchorEl])

  return (
    <Popper open={open} anchorEl={anchorEl} placement={placement} offset={offset} ref={panelRef} id={id} role="dialog" aria-label={label}>
      <div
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
