import { type KeyboardEvent, type ReactNode, type RefObject, useCallback, useEffect, useId, useRef, useState } from 'react'
import { useMediaQuery } from '../../hooks/use-media-query'
import {
  formatMonthName,
  formatPeriod,
  formatShortDate,
  type IsoDate,
  type Period,
  periodStart,
  shiftYear,
  todayIso,
} from '../../lib/dates'
import { cn } from '../../lib/utils'
import { BottomSheet } from './bottom-sheet'
import { IconButton } from './button'
import { CalendarPicker, type CalendarPickerProps } from './calendar-picker'
import { DATE_POPOVER_QUERY, DatePicker } from './date-picker'
import { Field, type FieldOwnProps, inputBoxVariants } from './field'
import { CalendarIcon, CaretLeftIcon, CaretRightIcon } from './icons'
import { TimeField, type TimeFieldProps } from './time-field'

type PickerOptions = Pick<CalendarPickerProps, 'locale' | 'weekStartsOn' | 'today' | 'previousMonthLabel' | 'nextMonthLabel'>

export type PickerPopupProps = {
  onClose: () => void
  /** Element holding the button that opened it and the popover (positioned `relative`). A click outside it closes. */
  containerRef: RefObject<HTMLElement | null>
  /** Accessible name of the popover or bottom sheet. */
  label?: string
  popoverClassName?: string
  children: ReactNode
}

/**
 * The layer of the period pickers: a popover under the button from 576px up (Esc or a click outside closes it), and a
 * bottom sheet below that.
 */
export function PickerPopup({ onClose, containerRef, label = 'Choose', popoverClassName, children }: PickerPopupProps) {
  const isXl = useMediaQuery(DATE_POPOVER_QUERY)

  useEffect(() => {
    if (!isXl) return
    const onPointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose()
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [isXl, containerRef, onClose])

  if (isXl)
    return (
      <div
        role="dialog"
        aria-label={label}
        className={cn(
          'absolute top-full left-0 z-30 mt-2 w-80 max-w-[calc(100vw-1rem)] rounded-2xl border-2 border-b-4 border-border bg-popover p-3 text-popover-foreground shadow-md',
          popoverClassName,
        )}
      >
        {children}
      </div>
    )
  return (
    <BottomSheet label={label} onClose={onClose}>
      <div className="flex justify-center pt-2">{children}</div>
    </BottomSheet>
  )
}

export type DatePickerPopupProps = PickerOptions & {
  value: IsoDate
  onSelect: (day: IsoDate) => void
  onClose: () => void
  containerRef: RefObject<HTMLElement | null>
  label?: string
  popoverClassName?: string
}

/** A calendar in a PickerPopup. Picking a day closes it. */
export function DatePickerPopup({
  value,
  onSelect,
  onClose,
  containerRef,
  label = 'Choose a date',
  popoverClassName,
  ...options
}: DatePickerPopupProps) {
  const pick = (day: IsoDate) => {
    onSelect(day)
    onClose()
  }
  return (
    <PickerPopup onClose={onClose} containerRef={containerRef} label={label} popoverClassName={popoverClassName}>
      <CalendarPicker value={value} onSelect={pick} {...options} />
    </PickerPopup>
  )
}

type TriggerFieldProps = FieldOwnProps & {
  label: ReactNode
  /** Text on the button. */
  display: ReactNode
  disabled?: boolean
  /** Submits the value with a form, in a hidden input. */
  name?: string
  value: string
  size?: 'small' | 'medium'
  className?: string
  /** Renders the popup; call `close` after a pick. */
  renderPopup: (close: () => void, containerRef: RefObject<HTMLDivElement | null>) => ReactNode
}

/** A button that looks like a field, with the label and helper text of Field, and opens a picker. */
function TriggerField({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  display,
  disabled,
  name,
  value,
  size = 'medium',
  className,
  renderPopup,
}: TriggerFieldProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      helperText={helperText}
      error={error}
      required={required}
      fullWidth={fullWidth}
      className={className}
    >
      {({ id, labelId, describedBy }) => (
        <div ref={containerRef} className="relative">
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={`${labelId} ${id}`}
            aria-describedby={describedBy}
            aria-invalid={error || undefined}
            onClick={() => setOpen((current) => !current)}
            className={cn(
              inputBoxVariants({ size, error }),
              'cursor-pointer text-left tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60',
              open && !error && 'border-primary',
            )}
          >
            <CalendarIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{display}</span>
          </button>
          {name && <input type="hidden" name={name} value={value} />}
          {open && renderPopup(close, containerRef)}
        </div>
      )}
    </Field>
  )
}

const popupName = (label: ReactNode, fallback: string) => (typeof label === 'string' ? label : fallback)

export type DateFieldProps = PickerOptions &
  FieldOwnProps & {
    label: ReactNode
    value: IsoDate
    onChange: (value: IsoDate) => void
    disabled?: boolean
    /** Submits the value with a form, in a hidden input. */
    name?: string
    size?: 'small' | 'medium'
    className?: string
  }

/**
 * A date in a button that looks like a field ("Wed, 12/16/2026") and opens the calendar. A `DatePicker` with
 * `trigger="button"`, kept for its simpler `value` and `onChange`.
 */
export function DateField({
  value,
  onChange,
  locale = 'en',
  weekStartsOn = 1,
  today,
  previousMonthLabel,
  nextMonthLabel,
  ...field
}: DateFieldProps) {
  return (
    <DatePicker
      {...field}
      trigger="button"
      value={value}
      onChange={(next) => next && onChange(next)}
      locale={locale}
      firstWeekday={weekStartsOn}
      today={today}
      previousMonthLabel={previousMonthLabel}
      nextMonthLabel={nextMonthLabel}
      dateFormat={formatShortDate}
    />
  )
}

export type RangeFieldsProps = PickerOptions & {
  from: IsoDate
  setFrom: (value: IsoDate) => void
  to: IsoDate
  setTo: (value: IsoDate) => void
  fromLabel?: string
  toLabel?: string
  className?: string
}

/** "From" and "To" date fields for a period. */
export function RangeFields({ from, setFrom, to, setTo, fromLabel = 'From', toLabel = 'To', className, ...options }: RangeFieldsProps) {
  return (
    <div className={cn('flex flex-wrap items-start gap-3', className)}>
      <DateField label={fromLabel} value={from} onChange={setFrom} className="w-auto min-w-44" {...options} />
      <DateField label={toLabel} value={to} onChange={setTo} className="w-auto min-w-44" {...options} />
    </div>
  )
}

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
  const items: { start: IsoDate; label: string; name: string }[] =
    period === 'month'
      ? Array.from({ length: 12 }, (_, i) => {
          const start = `${year}-${String(i + 1).padStart(2, '0')}-01`
          return { start, label: formatMonthName(start, locale), name: formatPeriod(start, 'month', locale) }
        })
      : period === 'quarter'
        ? Array.from({ length: 4 }, (_, i) => {
            const start = `${year}-${String(i * 3 + 1).padStart(2, '0')}-01`
            return { start, label: `Q${i + 1}`, name: formatPeriod(start, 'quarter', locale) }
          })
        : Array.from({ length: 12 }, (_, i) => {
            const start = `${firstYear + i}-01-01`
            return { start, label: String(firstYear + i), name: String(firstYear + i) }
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
              aria-label={item.name}
              onClick={() => onSelect(item.start)}
              className={cn(
                'flex h-11 cursor-pointer items-center justify-center rounded-xl text-sm font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                isSelected ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent',
                item.start === current && !isSelected && 'border-2 border-primary/50',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export type PeriodFieldProps = Omit<DateFieldProps, 'value' | 'onChange'> &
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
      renderPopup={(close, containerRef) => (
        <PickerPopup label={label} onClose={close} containerRef={containerRef}>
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
              close()
            }}
          />
        </PickerPopup>
      )}
    />
  )
}

/** A date and time as `YYYY-MM-DDTHH:mm` (or with seconds), with no time zone. */
export type IsoDateTime = string

export type DateTimeFieldProps = PickerOptions &
  Pick<TimeFieldProps, 'hour12' | 'seconds' | 'minuteStep'> & {
    /** Name of the pair, shown above both fields. */
    label: string
    value: IsoDateTime
    onChange: (value: IsoDateTime) => void
    dateLabel?: string
    timeLabel?: string
    helperText?: ReactNode
    error?: boolean
    disabled?: boolean
    /** Submits the value with a form, in a hidden input. */
    name?: string
    className?: string
  }

/** A date field and a time field side by side, in a fieldset, for one `YYYY-MM-DDTHH:mm` value. */
export function DateTimeField({
  label,
  value,
  onChange,
  dateLabel = 'Date',
  timeLabel = 'Time',
  helperText,
  error = false,
  disabled,
  name,
  hour12,
  seconds,
  minuteStep,
  className,
  ...options
}: DateTimeFieldProps) {
  const [date, time = '00:00'] = value.split('T')
  const helperId = useId()
  return (
    <fieldset
      aria-describedby={helperText ? helperId : undefined}
      className={cn('m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0', className)}
    >
      <legend className="mb-1.5 p-0 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap items-start gap-3">
        <DateField
          label={dateLabel}
          value={date}
          onChange={(day) => onChange(`${day}T${time}`)}
          error={error}
          disabled={disabled}
          className="w-auto min-w-44"
          {...options}
        />
        <TimeField
          label={timeLabel}
          value={time}
          onChange={(next) => onChange(`${date}T${next ?? '00:00'}`)}
          error={error}
          disabled={disabled}
          hour12={hour12}
          seconds={seconds}
          minuteStep={minuteStep}
          locale={options.locale}
          className="w-40"
        />
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      {helperText && (
        <p id={helperId} className={cn('m-0 text-xs', error ? 'font-bold text-destructive-ink' : 'text-muted-foreground')}>
          {helperText}
        </p>
      )}
    </fieldset>
  )
}
