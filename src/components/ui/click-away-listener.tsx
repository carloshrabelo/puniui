import { type ReactNode, useRef } from 'react'
import { type ClickAwayEvent, useClickAway } from '../../hooks/use-click-away'

// The hook lives in src/hooks; it is re-exported here so existing imports keep working.
export { useClickAway }

export type ClickAwayListenerProps = {
  onClickAway: (event: Event) => void
  children: ReactNode
  /** The event that counts as a click: the start of the press (default), its end, or the full click. */
  mouseEvent?: ClickAwayEvent
  /** Stops listening, e.g. while the element is closed. */
  disabled?: boolean
}

/**
 * Tells when the user presses outside its children, e.g. to close a menu. It wraps them in an element with
 * `display: contents`, so the layout does not change.
 */
export function ClickAwayListener({ onClickAway, children, mouseEvent = 'pointerdown', disabled = false }: ClickAwayListenerProps) {
  const ref = useRef<HTMLDivElement>(null)
  useClickAway(ref, onClickAway, { enabled: !disabled, event: mouseEvent })
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  )
}
