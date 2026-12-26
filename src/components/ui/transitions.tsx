import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '../../hooks/use-media-query'
import { cn } from '../../lib/utils'

export type TransitionProps = {
  /** Shown (`true`) or hidden. Changing it plays the transition. */
  in: boolean
  children: ReactNode
  /** Duration in milliseconds. */
  timeout?: number
  /** Plays the enter transition on mount too, when it starts shown. */
  appear?: boolean
  /** Removes the children from the page once hidden, instead of keeping them invisible. */
  unmountOnExit?: boolean
  /** Called when the exit transition ends. */
  onExited?: () => void
  className?: string
}

const REDUCED = '(prefers-reduced-motion: reduce)'

/**
 * Whether the children are in the page (`mounted`) and in their shown state (`shown`). Entering mounts first and
 * shows one frame later, so the browser has painted the hidden state to transition from.
 */
function useTransition({ in: inProp, timeout = 200, appear = true, unmountOnExit = false, onExited }: TransitionProps) {
  const reduced = useMediaQuery(REDUCED)
  const duration = reduced ? 0 : timeout
  const [mounted, setMounted] = useState(inProp || !unmountOnExit)
  const [shown, setShown] = useState(inProp && !appear)
  // Whether it has been shown: hiding something that never showed is not an exit.
  const wasIn = useRef(inProp)

  useEffect(() => {
    if (inProp) {
      wasIn.current = true
      setMounted(true)
      // Two frames: one to render the hidden state, one to change to the shown state.
      let second = 0
      const frame = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setShown(true))
      })
      return () => {
        cancelAnimationFrame(frame)
        cancelAnimationFrame(second)
      }
    }
    setShown(false)
    if (!wasIn.current) return
    const timer = setTimeout(() => {
      if (unmountOnExit) setMounted(false)
      onExited?.()
    }, duration)
    return () => clearTimeout(timer)
    // onExited is only called at the end of a change, so it is not a dependency.
  }, [inProp, unmountOnExit, duration])

  return { mounted, shown, style: { transitionDuration: `${duration}ms` } as CSSProperties }
}

/** Hidden: invisible, out of the accessibility tree and not focusable (`inert`). */
const hiddenProps = (shown: boolean) => ({ inert: !shown, 'aria-hidden': shown ? undefined : true })

/** Fades in and out. */
export function Fade(props: TransitionProps) {
  const { mounted, shown, style } = useTransition(props)
  if (!mounted) return null
  return (
    <div
      {...hiddenProps(shown)}
      style={style}
      className={cn('transition-[opacity,visibility] ease-out', shown ? 'visible opacity-100' : 'invisible opacity-0', props.className)}
    >
      {props.children}
    </div>
  )
}

export type GrowProps = TransitionProps & {
  /** Point it grows from, as CSS `transform-origin`, e.g. `bottom right` for a menu opened from a corner. */
  origin?: string
}

/** Fades in while growing from three quarters of its size. */
export function Grow({ origin = 'center', ...props }: GrowProps) {
  const { mounted, shown, style } = useTransition(props)
  if (!mounted) return null
  return (
    <div
      {...hiddenProps(shown)}
      style={{ ...style, transformOrigin: origin }}
      className={cn(
        'transition-[opacity,transform,visibility] ease-out',
        shown ? 'visible scale-100 opacity-100' : 'invisible scale-75 opacity-0',
        props.className,
      )}
    >
      {props.children}
    </div>
  )
}

export type SlideProps = TransitionProps & {
  /** Direction it moves while entering: `up` comes from below. */
  direction?: 'up' | 'down' | 'left' | 'right'
}

const offscreen = {
  up: 'translate-y-full',
  down: '-translate-y-full',
  left: 'translate-x-full',
  right: '-translate-x-full',
}

/** Slides in from one side by its own size. Put it in a parent with `overflow-hidden` to slide from an edge. */
export function Slide({ direction = 'up', ...props }: SlideProps) {
  const { mounted, shown, style } = useTransition(props)
  if (!mounted) return null
  return (
    <div
      {...hiddenProps(shown)}
      style={style}
      className={cn(
        'transition-[transform,visibility] ease-out',
        shown ? 'visible translate-x-0 translate-y-0' : cn('invisible', offscreen[direction]),
        props.className,
      )}
    >
      {props.children}
    </div>
  )
}

/** Opens and closes vertically, pushing the content under it. The height animates to the children's own height. */
export function Collapse(props: TransitionProps) {
  const { mounted, shown, style } = useTransition(props)
  if (!mounted) return null
  // A one-row grid animates from 0fr to 1fr, which is the content's height, without measuring it.
  return (
    <div
      {...hiddenProps(shown)}
      style={style}
      className={cn(
        'grid transition-[grid-template-rows,visibility] ease-out',
        shown ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        props.className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{props.children}</div>
    </div>
  )
}
