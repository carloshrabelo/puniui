import { useEffect } from 'react'
import { useLatest } from './use-latest'

/** Calls `callback` every `delay` ms, always the latest version of it. `null` pauses it. */
export function useInterval(callback: () => void, delay: number | null) {
  const latest = useLatest(callback)
  useEffect(() => {
    if (delay === null) return
    const timer = setInterval(() => latest.current(), delay)
    return () => clearInterval(timer)
  }, [delay, latest])
}
