import { useEffect } from 'react'
import { useLatest } from './use-latest'

/** Calls `callback` once after `delay` ms. `null` stops it; a new `delay` starts it again. */
export function useTimeout(callback: () => void, delay: number | null) {
  const latest = useLatest(callback)
  useEffect(() => {
    if (delay === null) return
    const timer = setTimeout(() => latest.current(), delay)
    return () => clearTimeout(timer)
  }, [delay, latest])
}
