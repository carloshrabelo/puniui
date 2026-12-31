import { type PointerEvent, type ReactNode, useRef } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'
import { CaretLeftIcon, CaretRightIcon } from './icons'

export type DiffProps = {
  /** Accessible name of the divider, e.g. "Compare before and after". */
  label: string
  /** On the left of the divider. Both sides fill the same box, so give them the same proportions. */
  before: ReactNode
  /** On the right of the divider. */
  after: ReactNode
  /** A visible tag in the corner of each side. */
  beforeLabel?: ReactNode
  afterLabel?: ReactNode
  /** Where the divider is, from 0 (all `after`) to 100 (all `before`). */
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** Give it a size here, e.g. `aspect-video`. */
  className?: string
}

const tag = 'pointer-events-none absolute top-3 rounded-lg bg-foreground px-2 py-1 text-xs font-bold text-background'

/**
 * Two versions of the same thing, one over the other, with a divider to drag: a photo before and after an edit. The
 * divider is a native range input for the keyboard and screen readers (arrows, PageUp/PageDown, Home/End).
 */
export function Diff({
  label,
  before,
  after,
  beforeLabel,
  afterLabel,
  value: controlled,
  defaultValue = 50,
  onChange,
  className,
}: DiffProps) {
  const [value, setValue] = useControllableState({ value: controlled, defaultValue, onChange })
  const inputRef = useRef<HTMLInputElement>(null)

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width === 0) return
    setValue(Math.round(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100))))
  }

  return (
    <div
      // Dragging works anywhere on the box; vertical swipes still scroll the page.
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        inputRef.current?.focus({ preventScroll: true })
        follow(event)
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && follow(event)}
      // A picture would start its own drag.
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        'relative isolate w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl border-2 border-b-4 border-border select-none',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        className,
      )}
    >
      <div className="size-full [&>img]:block [&>img]:size-full [&>img]:object-cover">
        {after}
        {afterLabel !== undefined && <span className={cn(tag, 'right-3')}>{afterLabel}</span>}
      </div>
      <div
        className="absolute inset-0 [&>img]:block [&>img]:size-full [&>img]:object-cover"
        style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
      >
        {before}
        {beforeLabel !== undefined && <span className={cn(tag, 'left-3')}>{beforeLabel}</span>}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-card" style={{ left: `${value}%` }}>
        <span className="absolute top-1/2 left-1/2 inline-flex size-11 -translate-1/2 items-center justify-center rounded-full border-2 border-b-4 border-border bg-card text-card-foreground">
          <CaretLeftIcon className="size-4" />
          <CaretRightIcon className="size-4" />
        </span>
      </div>
      <input
        ref={inputRef}
        type="range"
        // The divider always moves left to right, also on a right-to-left page.
        dir="ltr"
        min={0}
        max={100}
        value={value}
        aria-label={label}
        aria-valuetext={`${value}%`}
        onChange={(event) => setValue(Number(event.target.value))}
        className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
      />
    </div>
  )
}
