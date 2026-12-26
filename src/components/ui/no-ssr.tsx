import { type ReactNode, useEffect, useState } from 'react'

export type NoSsrProps = {
  children: ReactNode
  /** Shown on the server and in the first render, before the children. */
  fallback?: ReactNode
  /** Waits one more frame after mounting, so heavy children do not delay the first paint. */
  defer?: boolean
}

/**
 * Renders its children only in the browser, after the first render. For content that differs between the server and
 * the browser (the time, `window`, `localStorage`), so hydration does not complain.
 */
export function NoSsr({ children, fallback = null, defer = false }: NoSsrProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (!defer) return setMounted(true)
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [defer])
  return <>{mounted ? children : fallback}</>
}
