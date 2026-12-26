import { type RefCallback, useCallback, useState } from 'react'

export type UseInViewOptions = {
  /** How much of the element must be visible, from 0 to 1. Default: 0 (any pixel). */
  threshold?: number
  /** Grows or shrinks the viewport, like CSS margin, e.g. `'200px'` to load just before it scrolls in. */
  rootMargin?: string
  /** Stops watching once it has been seen, e.g. to reveal or load something only once. */
  once?: boolean
}

/**
 * Whether an element is in the viewport, with an `IntersectionObserver`. Returns `[ref, inView]`: pass `ref` to the
 * element. It is `false` until the first measure.
 */
export function useInView<T extends Element = HTMLElement>({ threshold = 0, rootMargin, once = false }: UseInViewOptions = {}) {
  const [inView, setInView] = useState(false)
  const ref: RefCallback<T> = useCallback(
    (element: T | null) => {
      if (!element) return
      const observer = new IntersectionObserver(
        ([entry]) => {
          setInView(entry.isIntersecting)
          if (once && entry.isIntersecting) observer.disconnect()
        },
        { threshold, rootMargin },
      )
      observer.observe(element)
      return () => observer.disconnect()
    },
    [threshold, rootMargin, once],
  )
  return [ref, inView] as const
}
