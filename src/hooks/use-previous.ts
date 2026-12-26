import { useState } from 'react'

/** The value `value` had on the previous render where it changed, or `undefined` the first time. */
export function usePrevious<T>(value: T): T | undefined {
  // Kept in state, not a ref read during render, so it is safe with concurrent rendering.
  const [state, setState] = useState<{ current: T; previous: T | undefined }>({ current: value, previous: undefined })
  if (!Object.is(state.current, value)) {
    const next = { current: value, previous: state.current }
    setState(next)
    return next.previous
  }
  return state.previous
}
