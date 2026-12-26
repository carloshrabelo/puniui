import { type RefObject, useEffect } from 'react'
import { useLatest } from './use-latest'

type Target = Window | Document | HTMLElement | MediaQueryList | null | undefined

/**
 * Listens to `type` on `target` (default: `window`) with the latest `handler`, removed on unmount. `target` can be a
 * ref. `enabled: false` removes the listener.
 */
export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: Window | null,
  options?: AddEventListenerOptions & { enabled?: boolean },
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  target: Document | null,
  options?: AddEventListenerOptions & { enabled?: boolean },
): void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  target: RefObject<HTMLElement | null> | HTMLElement | null,
  options?: AddEventListenerOptions & { enabled?: boolean },
): void
export function useEventListener(
  type: string,
  handler: (event: Event) => void,
  target: Target | RefObject<HTMLElement | null>,
  options?: AddEventListenerOptions & { enabled?: boolean },
): void
export function useEventListener(
  type: string,
  handler: (event: Event) => void,
  target?: Target | RefObject<HTMLElement | null>,
  { enabled = true, capture, passive, once }: AddEventListenerOptions & { enabled?: boolean } = {},
) {
  const latest = useLatest(handler)
  useEffect(() => {
    if (!enabled) return
    const element: Target = target === undefined ? window : target && 'current' in target ? target.current : target
    if (!element) return
    const listener = (event: Event) => latest.current(event)
    const listenerOptions = { capture, passive, once }
    element.addEventListener(type, listener, listenerOptions)
    return () => element.removeEventListener(type, listener, listenerOptions)
  }, [type, target, enabled, capture, passive, once, latest])
}
