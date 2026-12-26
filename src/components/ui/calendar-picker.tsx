import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import {
  addDays,
  formatDayOfMonth,
  formatFullDate,
  formatMonthYear,
  formatWeekdayShort,
  type IsoDate,
  monthStart,
  shiftMonth,
  todayIso,
  weekdayIndex,
  weekStart,
} from '../../lib/dates'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { CaretLeftIcon, CaretRightIcon } from './icons'

export type CalendarPickerProps = {
  /** Selected day, `YYYY-MM-DD`. */
  value: IsoDate
  onSelect: (day: IsoDate) => void
  /** Outlined as today. Defaults to today in the browser's time zone. */
  today?: IsoDate
  /** BCP 47 locale for month and weekday names. */
  locale?: string
  /** First day of the week: 0 = Sunday, 1 = Monday (default) … 6 = Saturday. */
  weekStartsOn?: number
  previousMonthLabel?: string
  nextMonthLabel?: string
  /** Picks whole weeks: the selected day's week is highlighted, and a click selects the first day of its week. */
  selectWeek?: boolean
  className?: string
}

/** Minimum swipe (px) to change month, and how much more horizontal than vertical it must be. */
const SWIPE_MIN = 40
const SWIPE_RATIO = 1.5

/**
 * Month calendar: today outlined and the selected day in primary. Arrow keys move by day (←/→) and week (↑/↓);
 * PageUp/PageDown change the month. On touch, a sideways swipe changes the month (vertical swipes still scroll).
 */
export function CalendarPicker({
  value,
  onSelect,
  today = todayIso(),
  locale = 'en',
  weekStartsOn = 1,
  previousMonthLabel = 'Previous month',
  nextMonthLabel = 'Next month',
  selectWeek = false,
  className,
}: CalendarPickerProps) {
  const selectedWeek = selectWeek ? weekStart(value, weekStartsOn) : null
  const [focused, setFocused] = useState(value)
  /** Direction of the last month change, for the enter animation (-1 previous, 1 next). */
  const [direction, setDirection] = useState<-1 | 0 | 1>(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)
  /** After a swipe, ignores the click the browser fires on the day where the finger left. */
  const swiped = useRef(false)
  const month = monthStart(focused)

  // The selected day changed from outside: show its month.
  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    setFocused(value)
    setDirection(0)
  }

  const goToMonth = (months: -1 | 1) => {
    setDirection(months)
    setFocused(shiftMonth(focused, months))
  }

  const onPointerDown = (event: PointerEvent) => {
    swiped.current = false
    if (event.pointerType === 'mouse') return
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
  }
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current
    swipe.current = null
    if (!start || start.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy) * SWIPE_RATIO) return
    // The "ghost" click comes right after pointerup; after that, the next click counts.
    swiped.current = true
    setTimeout(() => (swiped.current = false), 0)
    goToMonth(dx < 0 ? 1 : -1) // finger to the left = next month
  }

  const first = addDays(month, -weekdayIndex(month, weekStartsOn))
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i))
  const weekdays = cells.slice(0, 7)

  // Only after a key press: when it opens, focus stays on the button that opened it.
  useEffect(() => {
    if (!moved.current) return
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focused}"]`)?.focus()
  }, [focused])

  const onKeyDown = (event: KeyboardEvent) => {
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>)[event.key]
    const next = step
      ? addDays(focused, step)
      : event.key === 'PageUp'
        ? shiftMonth(focused, -1)
        : event.key === 'PageDown'
          ? shiftMonth(focused, 1)
          : undefined
    if (!next) return
    event.preventDefault()
    moved.current = true
    if (monthStart(next) !== month) setDirection(next > focused ? 1 : -1)
    setFocused(next)
  }

  return (
    <div className={cn('w-full max-w-sm space-y-2', className)}>
      <div className="flex items-center justify-between">
        <IconButton label={previousMonthLabel} icon={<CaretLeftIcon className="size-5" />} onClick={() => goToMonth(-1)} />
        <p aria-live="polite" className="m-0 font-bold">
          {formatMonthYear(month, locale)}
        </p>
        <IconButton label={nextMonthLabel} icon={<CaretRightIcon className="size-5" />} onClick={() => goToMonth(1)} />
      </div>
      {/* touch-pan-y: the browser handles vertical swipes only; horizontal ones change the month. The key per month
          restarts the enter animation on every change. */}
      <div
        key={month}
        ref={gridRef}
        role="group"
        aria-label={formatMonthYear(month, locale)}
        className={cn(
          'grid touch-pan-y grid-cols-7',
          selectWeek ? 'gap-y-1' : 'gap-1',
          direction === 1 && 'motion-safe:animate-month-next',
          direction === -1 && 'motion-safe:animate-month-previous',
        )}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
        onClickCapture={(event) => {
          if (!swiped.current) return
          swiped.current = false
          event.stopPropagation()
          event.preventDefault()
        }}
      >
        {weekdays.map((day) => (
          <span key={day} aria-hidden="true" className="py-1 text-center text-xs font-bold text-muted-foreground">
            {formatWeekdayShort(day, locale)}
          </span>
        ))}
        {cells.map((day) => {
          const selected = selectedWeek ? weekStart(day, weekStartsOn) === selectedWeek : day === value
          const outside = monthStart(day) !== month
          const column = weekdayIndex(day, weekStartsOn)
          return (
            <button
              key={day}
              type="button"
              data-day={day}
              tabIndex={day === focused ? 0 : -1}
              aria-pressed={selected}
              aria-current={day === today ? 'date' : undefined}
              aria-label={formatFullDate(day, locale)}
              onClick={() => onSelect(selectWeek ? weekStart(day, weekStartsOn) : day)}
              className={cn(
                'relative flex h-9 cursor-pointer items-center justify-center rounded-xl text-sm font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                // A selected week is one band: square inner corners.
                selectedWeek && selected && column !== 0 && 'rounded-l-none',
                selectedWeek && selected && column !== 6 && 'rounded-r-none',
                selected
                  ? 'bg-primary text-primary-foreground'
                  : outside
                    ? 'text-muted-foreground/60 hover:bg-accent'
                    : 'text-foreground hover:bg-accent',
                day === today && !selected && 'border-2 border-primary/50',
              )}
            >
              {formatDayOfMonth(day, locale)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
