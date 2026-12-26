import { useCallback, useState } from 'react'

/** A boolean with a stable `toggle`. `toggle()` flips it; `toggle(true)` or `toggle(false)` sets it. */
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = useCallback((next?: boolean) => setOn((previous) => (typeof next === 'boolean' ? next : !previous)), [])
  return [on, toggle] as const
}
