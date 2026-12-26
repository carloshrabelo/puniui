import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/**
 * `false` on the server and during hydration, `true` once the page runs in the browser. Use it to render
 * browser-only content without a hydration mismatch; the No SSR component wraps the same idea.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}
