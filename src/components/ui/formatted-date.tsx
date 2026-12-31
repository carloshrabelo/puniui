import type { HTMLAttributes, ReactNode } from 'react'
import { useNow } from '../../hooks/use-now'
import { cn } from '../../lib/utils'
import { focusRing } from './button'
import { useLabelTooltip } from './tooltip'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const formats = {
  date: { dateStyle: 'medium' },
  time: { timeStyle: 'short' },
  datetime: { dateStyle: 'medium', timeStyle: 'short' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

/** The calendar day of a moment as a number, so two of them can be subtracted. */
function dayNumber(time: number, timeZone?: string) {
  const parts = new Intl.DateTimeFormat('en', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(time)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return Date.UTC(get('year'), get('month') - 1, get('day')) / DAY
}

/** "now", "5 minutes ago", "in 3 hours", "yesterday", "in 6 days". From a day on, it counts calendar days. */
export function formatRelative(time: number, now: number, locale = 'en', timeZone?: string) {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const distance = time - now
  const size = Math.abs(distance)
  if (size < MINUTE) return format.format(0, 'second')
  if (size < HOUR) return format.format(Math.trunc(distance / MINUTE), 'minute')
  if (size < DAY) return format.format(Math.trunc(distance / HOUR), 'hour')
  return format.format(dayNumber(time, timeZone) - dayNumber(now, timeZone), 'day')
}

export type FormattedDateProps = Omit<HTMLAttributes<HTMLTimeElement>, 'children'> & {
  /** A `Date`, milliseconds or an ISO text. A day alone (`2027-01-05`) is that day in every time zone. */
  value: Date | number | string | null | undefined
  /** `relative`: "5 minutes ago", kept up to date, with the whole date in a tooltip. */
  format?: 'date' | 'time' | 'datetime' | 'relative'
  /** Replaces the look of the date: any option of `Intl.DateTimeFormat`. */
  options?: Intl.DateTimeFormatOptions
  /** With `relative`: from this many days away, it shows the date instead. */
  relativeDays?: number
  locale?: string
  /** E.g. `Europe/Lisbon`. Default: the browser's. */
  timeZone?: string
  /** Shown when there is no date, or it is not valid. */
  fallback?: ReactNode
  /** A relative date can get the keyboard focus, which shows its tooltip. Turn it off inside a link or a button. */
  focusable?: boolean
}

/** A date or a time in the reader's language, in a `<time>`. */
export function FormattedDate({
  value,
  format = 'date',
  relativeDays = 7,
  focusable = true,
  fallback = '—',
  ...props
}: FormattedDateProps) {
  const time = value === null || value === undefined ? NaN : new Date(value).getTime()
  if (Number.isNaN(time)) return <>{fallback}</>
  const day = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined
  if (format === 'relative') return <Relative {...props} time={time} day={day} relativeDays={relativeDays} focusable={focusable} />
  return <Absolute {...props} time={time} day={day} look={day ? formats.date : formats[format]} />
}

type PartProps = Omit<FormattedDateProps, 'value' | 'format' | 'relativeDays' | 'focusable' | 'fallback'> & { time: number; day?: string }

/** A day alone has no time to show, and is midnight in UTC: only UTC writes it as the same day. */
const zoneOf = (day: string | undefined, timeZone: string | undefined) => (day ? 'UTC' : timeZone)

function Absolute({
  time,
  day,
  look,
  options = look,
  locale = 'en',
  timeZone,
  ...props
}: PartProps & { look: Intl.DateTimeFormatOptions }) {
  return (
    // The server may be in another time zone or language.
    <time suppressHydrationWarning dateTime={day ?? new Date(time).toISOString()} {...props}>
      {new Intl.DateTimeFormat(locale, { ...options, timeZone: zoneOf(day, timeZone) }).format(time)}
    </time>
  )
}

function Relative({ relativeDays, focusable, options, className, ...part }: PartProps & { relativeDays: number; focusable: boolean }) {
  const now = useNow()
  const { time, day, locale = 'en', timeZone, ...props } = part
  // A day alone is compared with today's date in the reader's time zone, not with a moment.
  const days = dayNumber(time, zoneOf(day, timeZone)) - dayNumber(now, timeZone)
  const near = Math.abs(days) < relativeDays
  const whole = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    ...(!day && { timeStyle: 'short' }),
    timeZone: zoneOf(day, timeZone),
  }).format(time)
  const { props: withTooltip, tooltip } = useLabelTooltip<HTMLAttributes<HTMLTimeElement> & { disabled?: boolean }>(
    near ? whole : undefined,
    { ...props, tabIndex: near && focusable ? 0 : props.tabIndex },
  )

  if (!near) return <Absolute {...part} options={options} className={className} look={formats.date} />
  return (
    <>
      <time
        suppressHydrationWarning
        dateTime={day ?? new Date(time).toISOString()}
        {...withTooltip}
        className={cn('rounded-sm', focusRing, className)}
      >
        {day ? new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day') : formatRelative(time, now, locale, timeZone)}
      </time>
      {tooltip}
    </>
  )
}
