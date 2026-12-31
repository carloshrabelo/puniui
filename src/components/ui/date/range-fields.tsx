import { formatShortDate, type IsoDate } from '../../../lib/dates'
import { cn } from '../../../lib/utils'
import { DatePicker } from './date-picker'
import { type PickerOptions } from './picker-popup'

export type RangeFieldsProps = PickerOptions & {
  from: IsoDate
  setFrom: (value: IsoDate) => void
  to: IsoDate
  setTo: (value: IsoDate) => void
  fromLabel?: string
  toLabel?: string
  className?: string
}

/** "From" and "To" date buttons for a period. For one field that keeps the end after the start, use DateRangePicker. */
export function RangeFields({
  from,
  setFrom,
  to,
  setTo,
  fromLabel = 'From',
  toLabel = 'To',
  className,
  weekStartsOn = 1,
  ...options
}: RangeFieldsProps) {
  const shared = {
    trigger: 'button',
    dateFormat: formatShortDate,
    firstWeekday: weekStartsOn,
    className: 'w-auto min-w-44',
    ...options,
  } as const
  return (
    <div className={cn('flex flex-wrap items-start gap-3', className)}>
      <DatePicker label={fromLabel} value={from} onChange={(day) => day && setFrom(day)} {...shared} />
      <DatePicker label={toLabel} value={to} onChange={(day) => day && setTo(day)} {...shared} />
    </div>
  )
}
