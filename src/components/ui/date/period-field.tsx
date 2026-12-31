import { type KeyboardEvent, useRef, useState } from 'react'
import { formatMonthName, formatPeriod, type IsoDate, type Period, periodStart, shiftYear, todayIso } from '../../../lib/dates'
import { cn } from '../../../lib/utils'
import { IconButton } from '../button'
import { CalendarPicker } from './calendar'
import { type FieldOwnProps } from '../field'
import { CaretLeftIcon, CaretRightIcon } from '../icons'
import { PickerPopup, type PickerOptions, popupName, TriggerField, type TriggerFieldProps } from './picker-popup'

export type PeriodPickerProps = PickerOptions & {
  /** What one pick selects. */
  period: Period
  /** Any day of the selected period; the picker selects the period that holds it. */
  value: IsoDate
  /** Called with the first day of the picked period. */
  onSelect: (start: IsoDate) => void
  /** Names of the arrows that change the year (or the 12 years shown). */
  previousLabel?: string
  nextLabel?: string
  className?: string
}

/**
 * Picks a whole week, month, quarter or year. Weeks use the calendar with whole rows; months, quarters and years are a
 * grid of buttons with arrows to change the year (or the 12 years shown). Arrow keys move in the grid.
 */
export function PeriodPicker({
  period,
  value,
  onSelect,
  locale = 'en',
  weekStartsOn = 1,
  today = todayIso(),
  previousMonthLabel,
  nextMonthLabel,
  previousLabel,
  nextLabel,
  className,
}: PeriodPickerProps) {
  const selected = periodStart(value, period, weekStartsOn)
  const [shown, setShown] = useState(selected)
  const gridRef = useRef<HTMLDivElement>(null)
  if (period === 'week')
    return (
      <CalendarPicker
        selectWeek
        value={value}
        onSelect={onSelect}
        locale={locale}
        weekStartsOn={weekStartsOn}
        today={today}
        previousMonthLabel={previousMonthLabel}
        nextMonthLabel={nextMonthLabel}
        className={className}
      />
    )

  const year = Number(shown.slice(0, 4))
  const firstYear = year - (year % 12)
  // `hint` is read after the visible label (the year of a month or quarter), so the name starts with what is shown.
  const items: { start: IsoDate; label: string; hint?: string }[] =
    period === 'month'
      ? Array.from({ length: 12 }, (_, i) => {
          const start = `${year}-${String(i + 1).padStart(2, '0')}-01`
          return { start, label: formatMonthName(start, locale), hint: String(year) }
        })
      : period === 'quarter'
        ? Array.from({ length: 4 }, (_, i) => {
            const start = `${year}-${String(i * 3 + 1).padStart(2, '0')}-01`
            return { start, label: `Q${i + 1}`, hint: String(year) }
          })
        : Array.from({ length: 12 }, (_, i) => {
            const start = `${firstYear + i}-01-01`
            return { start, label: String(firstYear + i) }
          })
  const columns = period === 'quarter' ? 4 : 3
  const step = period === 'year' ? 12 : 1
  const heading = period === 'year' ? `${firstYear} – ${firstYear + 11}` : String(year)
  const current = periodStart(today, period, weekStartsOn)
  const selectedIndex = items.findIndex((item) => item.start === selected)
  const focusIndex = selectedIndex === -1 ? 0 : selectedIndex

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }
    const move = moves[event.key]
    if (move === undefined) return
    const buttons = [...(gridRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const next = buttons[buttons.indexOf(document.activeElement as HTMLButtonElement) + move]
    if (!next) return
    event.preventDefault()
    for (const button of buttons) button.tabIndex = -1
    next.tabIndex = 0
    next.focus()
  }

  return (
    <div className={cn('w-full max-w-sm space-y-2', className)}>
      <div className="flex items-center justify-between">
        <IconButton
          label={previousLabel ?? (period === 'year' ? 'Previous years' : 'Previous year')}
          icon={<CaretLeftIcon className="size-5" />}
          onClick={() => setShown(shiftYear(shown, -step))}
        />
        <p aria-live="polite" className="m-0 font-bold tabular-nums">
          {heading}
        </p>
        <IconButton
          label={nextLabel ?? (period === 'year' ? 'Next years' : 'Next year')}
          icon={<CaretRightIcon className="size-5" />}
          onClick={() => setShown(shiftYear(shown, step))}
        />
      </div>
      <div
        key={heading}
        ref={gridRef}
        role="group"
        aria-label={heading}
        onKeyDown={onKeyDown}
        className={cn('grid gap-1', columns === 4 ? 'grid-cols-4' : 'grid-cols-3')}
      >
        {items.map((item, index) => {
          const isSelected = item.start === selected
          return (
            <button
              key={item.start}
              type="button"
              tabIndex={index === focusIndex ? 0 : -1}
              aria-pressed={isSelected}
              aria-current={item.start === current ? 'date' : undefined}
              onClick={() => onSelect(item.start)}
              className={cn(
                'flex h-11 cursor-pointer items-center justify-center rounded-xl text-sm font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                isSelected ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent',
                item.start === current && !isSelected && 'border-2 border-primary/50',
              )}
            >
              {item.label}
              {item.hint && <span className="sr-only"> {item.hint}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export type PeriodFieldProps = PickerOptions &
  Pick<TriggerFieldProps, keyof FieldOwnProps | 'disabled' | 'name' | 'size' | 'className'> &
  Pick<PeriodPickerProps, 'previousLabel' | 'nextLabel'> & {
    period: Period
    /** First day of the selected period (any day of it works). */
    value: IsoDate
    /** Called with the first day of the picked period. */
    onChange: (start: IsoDate) => void
  }

/** A field that picks a week ("Dec 7 – 13, 2026"), month ("December 2026"), quarter ("Q4 2026") or year. */
export function PeriodField({
  period,
  value,
  onChange,
  locale,
  weekStartsOn,
  today,
  previousMonthLabel,
  nextMonthLabel,
  previousLabel,
  nextLabel,
  ...field
}: PeriodFieldProps) {
  const label = popupName(field.label, `Choose a ${period}`)
  return (
    <TriggerField
      {...field}
      value={periodStart(value, period, weekStartsOn)}
      display={formatPeriod(value, period, locale ?? 'en', weekStartsOn)}
      renderPopup={(popup) => (
        <PickerPopup label={label} {...popup}>
          <PeriodPicker
            period={period}
            value={value}
            locale={locale}
            weekStartsOn={weekStartsOn}
            today={today}
            previousMonthLabel={previousMonthLabel}
            nextMonthLabel={nextMonthLabel}
            previousLabel={previousLabel}
            nextLabel={nextLabel}
            onSelect={(start) => {
              onChange(start)
              popup.onClose()
            }}
          />
        </PickerPopup>
      )}
    />
  )
}
