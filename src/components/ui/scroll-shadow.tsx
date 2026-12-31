import { type HTMLAttributes, useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

export type ScrollShadowProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: 'vertical' | 'horizontal'
  /** Length of the fade, in pixels. */
  size?: number
  /** Accessible name of the area. Give one when nothing inside takes the focus, such as a text. */
  label?: string
}

/**
 * A scroll area that fades at the edge where there is more to see. Limit its height (or width) with `className`. The
 * fade is a mask, so it works over any background.
 */
export function ScrollShadow({
  orientation = 'vertical',
  size = 40,
  label,
  className,
  style,
  onScroll,
  children,
  ...props
}: ScrollShadowProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ start: false, end: false, rtl: false })
  const vertical = orientation === 'vertical'

  const update = useCallback(() => {
    const box = ref.current
    if (!box) return
    // In a right-to-left page scrollLeft goes from 0 to a negative number.
    const at = Math.abs(vertical ? box.scrollTop : box.scrollLeft)
    const room = vertical ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth
    const next = { start: at > 1, end: at < room - 1, rtl: !vertical && getComputedStyle(box).direction === 'rtl' }
    setMore((previous) => (previous.start === next.start && previous.end === next.end && previous.rtl === next.rtl ? previous : next))
  }, [vertical])

  // The box or what is inside changed size.
  useEffect(() => {
    const box = ref.current
    if (!box) return
    update()
    const observer = new ResizeObserver(update)
    observer.observe(box)
    for (const child of box.children) observer.observe(child)
    return () => observer.disconnect()
  }, [update, children])

  const scrolls = more.start || more.end
  const to = vertical ? 'bottom' : more.rtl ? 'left' : 'right'
  const mask = scrolls
    ? `linear-gradient(to ${to}, transparent, #000 ${more.start ? size : 0}px, #000 calc(100% - ${more.end ? size : 0}px), transparent)`
    : undefined
  return (
    <div
      ref={ref}
      role={label ? 'region' : undefined}
      aria-label={label}
      // The keyboard can only scroll an area that takes the focus.
      tabIndex={scrolls && label ? 0 : undefined}
      onScroll={(event) => {
        onScroll?.(event)
        update()
      }}
      className={cn(
        'rounded-lg focus-visible:outline-2 focus-visible:outline-ring',
        vertical ? 'overflow-x-hidden overflow-y-auto' : 'overflow-x-auto overflow-y-hidden',
        className,
      )}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      {children}
    </div>
  )
}
