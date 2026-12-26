import { type HTMLAttributes, useEffect, useRef } from 'react'
import { cn } from '../../lib/utils'

const colors = {
  primary: 'var(--primary)',
  badge: 'var(--badge)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  info: 'var(--info)',
  error: 'var(--destructive)',
}

export type BorderBeamProps = HTMLAttributes<HTMLDivElement> & {
  /** Colour of the light, from the theme. */
  color?: keyof typeof colors
  /** Seconds for one lap. */
  duration?: number
  /** Length of the light, as a share of the lap (0–1). */
  length?: number
  /** Width of the border it travels on, in pixels. Match the element's border. */
  borderWidth?: number
  /** Stops the light (it also stops when the user asked for less motion). */
  paused?: boolean
}

// The `puni-border-beam` keyframes live in theme.css: a <style> element here would break under a strict CSP.

/**
 * A light that travels around the border of its child, e.g. to draw the eye to a new feature or a live item. Give it
 * the child's rounding (`className="rounded-2xl"`); the light runs on the outer `borderWidth` pixels.
 */
export function BorderBeam({
  color = 'primary',
  duration = 6,
  length = 0.2,
  borderWidth = 2,
  paused = false,
  className,
  style,
  children,
  ...props
}: BorderBeamProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  // The spinning gradient is a square as wide as the element's diagonal, so it always covers the corners.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--beam-size', `${Math.ceil(Math.hypot(root.offsetWidth, root.offsetHeight))}px`)
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const stop = Math.round(Math.min(1, Math.max(0.02, length)) * 100)
  return (
    <div ref={rootRef} className={cn('relative isolate', className)} style={style} {...props}>
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
        style={{
          padding: borderWidth,
          // Only the ring between the padding box and the content box shows.
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          // The standard property last, so browsers that have it use it.
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
      >
        <div
          className={cn(
            'absolute top-1/2 left-1/2 size-(--beam-size) motion-reduce:[animation-play-state:paused]',
            paused && '[animation-play-state:paused]',
          )}
          style={{
            transform: 'translate(-50%, -50%)',
            background: `conic-gradient(from 0deg, transparent 0% ${100 - stop}%, ${colors[color]} 100%)`,
            animation: `puni-border-beam ${duration}s linear infinite`,
          }}
        />
      </div>
    </div>
  )
}
