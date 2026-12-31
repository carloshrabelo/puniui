import { type ReactNode, useId } from 'react'
import { formatShortDate } from '../../../lib/dates'
import { cn } from '../../../lib/utils'
import { TimeField, type TimeFieldProps } from '../time-field'
import { type PickerOptions } from './picker-popup'
import { DatePicker } from './date-picker'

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
  weekStartsOn = 1,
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
        <DatePicker
          trigger="button"
          dateFormat={formatShortDate}
          firstWeekday={weekStartsOn}
          label={dateLabel}
          value={date}
          onChange={(day) => day && onChange(`${day}T${time}`)}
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
