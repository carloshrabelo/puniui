import { type RefObject, useCallback, useEffect, useId, useRef, useState } from 'react'
import { useMediaQuery, XL_QUERY } from '../../hooks/use-media-query'
import { formatShortDate, type IsoDate } from '../../lib/dates'
import { cn } from '../../lib/utils'
import { BottomSheet } from './bottom-sheet'
import { CalendarPicker, type CalendarPickerProps } from './calendar-picker'
import { focusRing } from './button'
import { CalendarIcon } from './icons'

type PickerOptions = Pick<CalendarPickerProps, 'locale' | 'weekStartsOn' | 'today' | 'previousMonthLabel' | 'nextMonthLabel'>

export type DatePickerPopupProps = PickerOptions & {
  value: IsoDate
  onSelect: (day: IsoDate) => void
  onClose: () => void
  /** Element holding the button that opened it and the popover (positioned `relative`). A click outside it closes. */
  containerRef: RefObject<HTMLElement | null>
  /** Accessible name of the bottom sheet. */
  label?: string
  popoverClassName?: string
}

/**
 * A calendar to pick a day: a popover under the button from `xl` up (Esc or a click outside closes it), and a bottom
 * sheet below that. Picking a day closes it.
 */
export function DatePickerPopup({
  value,
  onSelect,
  onClose,
  containerRef,
  label = 'Choose a date',
  popoverClassName,
  ...options
}: DatePickerPopupProps) {
  const isXl = useMediaQuery(XL_QUERY)

  useEffect(() => {
    if (!isXl) return
    const onPointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [isXl, containerRef, onClose])

  const pick = (day: IsoDate) => {
    onSelect(day)
    onClose()
  }
  const picker = <CalendarPicker value={value} onSelect={pick} {...options} />

  if (isXl)
    return (
      <div
        role="dialog"
        aria-label={label}
        className={cn(
          'absolute top-full left-0 z-30 mt-2 w-80 rounded-2xl border-2 border-b-4 border-border bg-popover p-3 text-popover-foreground shadow-md',
          popoverClassName,
        )}
      >
        {picker}
      </div>
    )
  return (
    <BottomSheet label={label} onClose={onClose}>
      <div className="flex justify-center pt-2">{picker}</div>
    </BottomSheet>
  )
}

export type DateFieldProps = PickerOptions & {
  label: string
  value: IsoDate
  onChange: (value: IsoDate) => void
  className?: string
}

/** A date in a button that looks like a field ("Wed, 12/16/2026") and opens the calendar. */
export function DateField({ label, value, onChange, className, ...options }: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const labelId = useId()
  const close = useCallback(() => setOpen(false), [])
  return (
    <div ref={containerRef} className={cn('relative flex flex-col items-start gap-1 text-sm', className)}>
      <span id={labelId} className="text-muted-foreground">
        {label}
      </span>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={labelId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 tabular-nums hover:bg-accent',
          focusRing,
        )}
      >
        <CalendarIcon className="size-5 text-muted-foreground" />
        <span>
          <span className="sr-only">{label}: </span>
          {formatShortDate(value, options.locale ?? 'en')}
        </span>
      </button>
      {open && <DatePickerPopup label={label} value={value} onSelect={onChange} onClose={close} containerRef={containerRef} {...options} />}
    </div>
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
    <div className={cn('flex flex-wrap items-end gap-3', className)}>
      <DateField label={fromLabel} value={from} onChange={setFrom} {...options} />
      <DateField label={toLabel} value={to} onChange={setTo} {...options} />
    </div>
  )
}
