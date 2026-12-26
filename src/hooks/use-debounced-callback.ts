import { useEffect, useMemo, useRef } from 'react'
import { useLatest } from './use-latest'

/**
 * A stable function that calls `callback` once the calls stop for `delay` ms, with the last arguments. It also has
 * `cancel()` and `flush()` (runs the pending call now). A pending call is dropped when the component unmounts.
 */
export function useDebouncedCallback<Args extends unknown[]>(callback: (...args: Args) => void, delay = 300) {
  const latest = useLatest(callback)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pendingArgs = useRef<Args | null>(null)

  const debounced = useMemo(() => {
    const cancel = () => {
      clearTimeout(timer.current)
      timer.current = undefined
      pendingArgs.current = null
    }
    const flush = () => {
      const args = pendingArgs.current
      cancel()
      if (args) latest.current(...args)
    }
    const run = (...args: Args) => {
      pendingArgs.current = args
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, delay)
    }
    return Object.assign(run, { cancel, flush, isPending: () => pendingArgs.current !== null })
  }, [delay, latest])

  useEffect(() => debounced.cancel, [debounced])
  return debounced
}
