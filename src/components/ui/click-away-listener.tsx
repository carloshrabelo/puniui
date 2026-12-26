import { type ReactNode, type RefObject, useEffect, useRef } from 'react'

type ClickAwayEvent = 'pointerdown' | 'pointerup' | 'click'

/**
 * Calls `onClickAway` when a press starts (or ends, with `event`) outside `ref`. Presses inside any of `ignore` (e.g.
 * the button that toggles the element) do not count.
 */
export function useClickAway(
  ref: RefObject<Element | null>,
  onClickAway: (event: Event) => void,
  {
    enabled = true,
    event = 'pointerdown',
    ignore = [],
  }: { enabled?: boolean; event?: ClickAwayEvent; ignore?: readonly (Element | null)[] } = {},
) {
  // Always the latest callback and ignored elements, without re-adding the listener.
  const latest = useRef({ onClickAway, ignore })
  latest.current = { onClickAway, ignore }

  useEffect(() => {
    if (!enabled) return
    const listener = (e: Event) => {
      const target = e.target as Node | null
      if (!target || !target.isConnected) return
      if (ref.current?.contains(target)) return
      if (latest.current.ignore.some((element) => element?.contains(target))) return
      latest.current.onClickAway(e)
    }
    document.addEventListener(event, listener)
    return () => document.removeEventListener(event, listener)
  }, [ref, enabled, event])
}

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
