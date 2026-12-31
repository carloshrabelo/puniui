import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon } from './icons'

export type CarouselProps = {
  /** Accessible name of the carousel, e.g. "Featured events". */
  label: string
  /** The slides: one child per slide. */
  children: ReactNode
  /** Moves to the next slide on its own, every `autoplay` ms (`true`: 5000). It pauses while hovered or focused, and has a pause button. */
  autoplay?: boolean | number
  /** After the last slide comes the first. */
  loop?: boolean
  /** Previous and next buttons over the sides. */
  arrows?: boolean
  /** A dot per slide, under the slides. */
  dots?: boolean
  /** Small pictures under the slides instead of the dots, one per slide, in the same order. */
  thumbnails?: ReactNode[]
  /** The slide shown first. */
  defaultIndex?: number
  onChange?: (index: number) => void
  /** Texts of the controls, for translation. */
  previousLabel?: string
  nextLabel?: string
  pauseLabel?: string
  playLabel?: string
  /** Name of a dot or thumbnail: "Go to slide 2 of 5". */
  getDotLabel?: (index: number, count: number) => string
  /** Name of a slide: "2 of 5". */
  getSlideLabel?: (index: number, count: number) => string
  className?: string
  /** Classes of each slide, e.g. a height. */
  slideClassName?: string
}

/**
 * Slides shown one at a time, that the user can swipe (CSS scroll snap), move with the arrows or jump to with the dots.
 * Follows the WAI-ARIA carousel pattern: with autoplay, a pause button comes first, and the rotation stops while the
 * pointer or the focus is inside. With reduced motion, autoplay starts paused and slides change without animation.
 */
export function Carousel({
  label,
  children,
  autoplay = false,
  loop = true,
  arrows = true,
  dots = true,
  thumbnails,
  defaultIndex = 0,
  onChange,
  previousLabel = 'Previous slide',
  nextLabel = 'Next slide',
  pauseLabel = 'Stop the slides',
  playLabel = 'Play the slides',
  getDotLabel = (index, count) => `Go to slide ${index + 1} of ${count}`,
  getSlideLabel = (index, count) => `${index + 1} of ${count}`,
  className,
  slideClassName,
}: CarouselProps) {
  const reducedMotion = usePrefersReducedMotion()
  const slides = Children.toArray(children)
  const count = slides.length
  const trackRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(Math.min(defaultIndex, Math.max(0, count - 1)))
  const interval = autoplay === true ? 5000 : autoplay || 0
  const [playing, setPlaying] = useState(interval > 0)
  const [paused, setPaused] = useState({ hover: false, focus: false })
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (reducedMotion) setPlaying(false)
  }, [reducedMotion])

  // Shows the default slide without animating to it (on mount only).
  useEffect(() => {
    const track = trackRef.current
    if (track) track.scrollLeft = index * track.clientWidth
  }, [])

  const goTo = useCallback(
    (target: number) => {
      const track = trackRef.current
      if (!track || count === 0) return
      const next = loop ? (target + count) % count : Math.min(Math.max(target, 0), count - 1)
      track.scrollTo({ left: next * track.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth' })
    },
    [count, loop, reducedMotion],
  )

  // The current slide follows the scroll position, so swipes and the buttons agree.
  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    const current = Math.round(track.scrollLeft / track.clientWidth)
    if (current !== index) {
      setIndex(current)
      onChangeRef.current?.(current)
    }
  }

  const rotating = playing && !paused.hover && !paused.focus && count > 1
  useEffect(() => {
    if (!rotating) return
    const id = window.setTimeout(() => goTo(index + 1), interval)
    return () => window.clearTimeout(id)
  }, [rotating, index, interval, goTo])

  // Keeps the current thumbnail in the middle of the strip. Not scrollIntoView, which would also scroll the page.
  const strip = thumbnails !== undefined && count > 1
  useEffect(() => {
    const box = stripRef.current
    const current = box?.children[index] as HTMLElement | undefined
    if (!box || !current) return
    const left = current.offsetLeft - (box.clientWidth - current.offsetWidth) / 2
    box.scrollTo?.({ left, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [index, strip, reducedMotion])

  const atStart = !loop && index === 0
  const atEnd = !loop && index === count - 1
  const control =
    'border-2 border-border bg-card/90 text-foreground shadow-sm backdrop-blur hover:bg-card disabled:opacity-0 motion-reduce:transition-none'

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('relative', className)}
      onPointerEnter={() => setPaused((p) => ({ ...p, hover: true }))}
      onPointerLeave={() => setPaused((p) => ({ ...p, hover: false }))}
      onFocus={() => setPaused((p) => ({ ...p, focus: true }))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused((p) => ({ ...p, focus: false }))
      }}
      onKeyDown={(event) => {
        if (event.target !== trackRef.current) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          goTo(index - 1)
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          goTo(index + 1)
        }
      }}
    >
      {interval > 0 && (
        <IconButton
          size="small"
          label={playing ? pauseLabel : playLabel}
          icon={playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
          onClick={() => setPlaying(!playing)}
          className={cn('absolute top-2 right-2 z-10', control)}
        />
      )}
      <div
        ref={trackRef}
        onScroll={onScroll}
        // Focusable so the arrow keys and screen readers can reach a scrolling region (axe: scrollable-region-focusable).
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-live={rotating ? 'off' : 'polite'}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={getSlideLabel(i, count)}
            aria-hidden={i !== index || undefined}
            inert={i !== index}
            className={cn('w-full shrink-0 snap-start snap-always', slideClassName)}
          >
            {slide}
          </div>
        ))}
      </div>
      {arrows && count > 1 && (
        <>
          <IconButton
            label={previousLabel}
            icon={<CaretLeftIcon className="size-5" />}
            disabled={atStart}
            onClick={() => goTo(index - 1)}
            className={cn('absolute top-1/2 left-2 -translate-y-1/2', strip ? '-mt-9' : dots && '-mt-4', control)}
          />
          <IconButton
            label={nextLabel}
            icon={<CaretRightIcon className="size-5" />}
            disabled={atEnd}
            onClick={() => goTo(index + 1)}
            className={cn('absolute top-1/2 right-2 -translate-y-1/2', strip ? '-mt-9' : dots && '-mt-4', control)}
          />
        </>
      )}
      {strip && (
        <div
          ref={stripRef}
          className="relative mt-2 flex gap-2 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={getDotLabel(i, count)}
              aria-current={i === index || undefined}
              onClick={() => goTo(i)}
              className={cn(
                'h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-opacity focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none',
                i === index ? 'border-primary' : 'border-border opacity-60 hover:opacity-100 focus-visible:opacity-100',
              )}
            >
              <span aria-hidden="true" className="block size-full [&>img]:block [&>img]:size-full [&>img]:object-cover">
                {thumbnails[i]}
              </span>
            </button>
          ))}
        </div>
      )}
      {dots && !strip && count > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={getDotLabel(i, count)}
              aria-current={i === index || undefined}
              onClick={() => goTo(i)}
              className="group touch-target flex size-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                className={cn(
                  'h-2 rounded-full transition-all duration-300 motion-reduce:transition-none',
                  i === index ? 'w-5 bg-primary' : 'w-2 bg-border group-hover:bg-muted-foreground',
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
