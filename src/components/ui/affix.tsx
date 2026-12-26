import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

export type AffixProps = {
  /** Sticks this many pixels from the top once the page scrolls past it. The default when neither offset is set. */
  offsetTop?: number
  /** Sticks this many pixels from the bottom instead. */
  offsetBottom?: number
  /**
   * The scrolling element to stick in, when CSS sticky cannot work: an ancestor between the Affix and that element
   * clips it (`overflow: hidden`). The Affix then follows that element's scrolling with JavaScript.
   */
  target?: RefObject<HTMLElement | null>
  /** Called when it starts or stops sticking. */
  onChange?: (affixed: boolean) => void
  children: ReactNode
  /** Classes of the sticking element; `data-affixed` is set while it sticks, e.g. `data-affixed:shadow-md`. */
  className?: string
}

/**
 * Keeps an element in view while the page scrolls, e.g. a toolbar or a table of contents. It uses `position: sticky`,
 * which sticks within the Affix's parent: put it in a parent as tall as the area it should stay in.
 */
export function Affix({ offsetTop, offsetBottom, target, onChange, children, className }: AffixProps) {
  const bottom = offsetBottom !== undefined && offsetTop === undefined
  const offset = (bottom ? offsetBottom : offsetTop) ?? 0
  const [affixed, setAffixed] = useState(false)
  const [fixed, setFixed] = useState<{ top: number; left: number; width: number } | null>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  // With a target, follow its scrolling with JavaScript: something keeps sticky from working.
  const outside = () => !!target?.current

  useEffect(() => {
    const marker = sentinel.current
    if (!marker) return
    const root = target?.current ?? null
    if (outside()) {
      const scroller = target!.current!
      const update = () => {
        const area = scroller.getBoundingClientRect()
        const at = marker.getBoundingClientRect()
        const height = box.current?.offsetHeight ?? 0
        // It lets go once its parent scrolls past, as sticky would.
        const parent = marker.parentElement!.getBoundingClientRect()
        const stick = bottom
          ? at.bottom > area.bottom - offset && parent.top + height < area.bottom - offset
          : at.top < area.top + offset && parent.bottom - height > area.top + offset
        setFixed(
          stick
            ? {
                top: bottom ? area.bottom - offset - height : area.top + offset,
                left: at.left,
                width: at.width,
              }
            : null,
        )
        setAffixed(stick)
      }
      update()
      scroller.addEventListener('scroll', update, { passive: true })
      window.addEventListener('scroll', update, { passive: true })
      window.addEventListener('resize', update)
      return () => {
        scroller.removeEventListener('scroll', update)
        window.removeEventListener('scroll', update)
        window.removeEventListener('resize', update)
      }
    }
    // Sticky: a sentinel just before the element leaves the area (shrunk by the offset) when the element sticks.
    const observer = new IntersectionObserver(
      ([entry]) => {
        const area = entry.rootBounds
        if (!area) return
        setAffixed(!entry.isIntersecting && (bottom ? entry.boundingClientRect.top > area.bottom : entry.boundingClientRect.top < area.top))
      },
      { root, rootMargin: bottom ? `0px 0px -${offset}px 0px` : `-${offset + 1}px 0px 0px 0px`, threshold: [0, 1] },
    )
    observer.observe(marker)
    return () => observer.disconnect()
  }, [offset, bottom, target])

  useEffect(() => onChangeRef.current?.(affixed), [affixed])

  const sentinelElement = <div ref={sentinel} aria-hidden="true" className="h-px" />
  return (
    <>
      {!bottom && sentinelElement}
      {/* Keeps the place of a fixed element, so the content under it does not jump. */}
      {fixed && <div aria-hidden="true" style={{ height: box.current?.offsetHeight }} />}
      <div
        ref={box}
        data-affixed={affixed || undefined}
        style={
          fixed
            ? { position: 'fixed', top: fixed.top, left: fixed.left, width: fixed.width }
            : bottom
              ? { bottom: offset }
              : { top: offset }
        }
        className={cn('z-10', !fixed && 'sticky', className)}
      >
        {children}
      </div>
      {bottom && sentinelElement}
    </>
  )
}
