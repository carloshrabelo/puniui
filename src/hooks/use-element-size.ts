import { type RefCallback, useCallback, useState } from 'react'

export type ElementSize = { width: number; height: number }

/**
 * The size of an element (its border box, in CSS pixels), kept up to date with a `ResizeObserver`. Returns
 * `[ref, size]`: pass `ref` to the element. The size is `{ width: 0, height: 0 }` until it is measured.
 */
export function useElementSize<T extends Element = HTMLElement>() {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })
  const ref: RefCallback<T> = useCallback((element: T | null) => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0]
      const width = box ? box.inlineSize : entry.contentRect.width
      const height = box ? box.blockSize : entry.contentRect.height
      setSize((previous) => (previous.width === width && previous.height === height ? previous : { width, height }))
    })
    observer.observe(element)
    // React 19 calls the returned function when the element goes away.
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}
