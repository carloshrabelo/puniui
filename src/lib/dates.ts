/** A calendar day as `YYYY-MM-DD`, with no time or time zone. */
export type IsoDate = string

/** Noon UTC of the day: formatting it in UTC never shifts it to the previous or next day. */
const noonUtc = (day: IsoDate) => new Date(`${day}T12:00:00Z`)

export function addDays(day: IsoDate, days: number): IsoDate {
  const date = noonUtc(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** First day of the day's month. */
export const monthStart = (day: IsoDate): IsoDate => `${day.slice(0, 8)}01`

export function shiftMonth(day: IsoDate, months: number): IsoDate {
  const [year, month] = day.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1 + months, 1, 12)).toISOString().slice(0, 10)
}

/** Position of the day in a week that starts on `weekStartsOn` (0 = Sunday … 6 = Saturday). */
export const weekdayIndex = (day: IsoDate, weekStartsOn: number) => (noonUtc(day).getUTCDay() - weekStartsOn + 7) % 7

/** Today in the browser's time zone. */
export function todayIso(): IsoDate {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12)).toISOString().slice(0, 10)
}

const format = (day: IsoDate, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(noonUtc(day))

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1)

/** "November 2026" */
export const formatMonthYear = (day: IsoDate, locale: string) => capitalize(format(day, locale, { month: 'long', year: 'numeric' }))
/** "Mon" */
export const formatWeekdayShort = (day: IsoDate, locale: string) => capitalize(format(day, locale, { weekday: 'short' }).replace('.', ''))
/** "7" */
export const formatDayOfMonth = (day: IsoDate, locale: string) => format(day, locale, { day: 'numeric' })
/** "Monday, December 7, 2026" */
export const formatFullDate = (day: IsoDate, locale: string) => capitalize(format(day, locale, { dateStyle: 'full' }))
/** "Mon, 12/7/2026" */
export const formatShortDate = (day: IsoDate, locale: string) =>
  `${formatWeekdayShort(day, locale)}, ${format(day, locale, { day: '2-digit', month: '2-digit', year: 'numeric' })}`

/** First day of the week that holds the day. */
export const weekStart = (day: IsoDate, weekStartsOn: number): IsoDate => addDays(day, -weekdayIndex(day, weekStartsOn))

/** First day of the day's quarter (January, April, July or October). */
export function quarterStart(day: IsoDate): IsoDate {
  const month = Number(day.slice(5, 7))
  const first = Math.floor((month - 1) / 3) * 3 + 1
  return `${day.slice(0, 4)}-${String(first).padStart(2, '0')}-01`
}

/** January 1 of the day's year. */
export const yearStart = (day: IsoDate): IsoDate => `${day.slice(0, 4)}-01-01`

/** The same day of the month in another year (February 29 becomes March 1). */
export const shiftYear = (day: IsoDate, years: number): IsoDate => {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(Date.UTC(year + years, month - 1, date, 12)).toISOString().slice(0, 10)
}

/** A span of time to pick as a whole. */
export type Period = 'week' | 'month' | 'quarter' | 'year'

/** First day of the period that holds the day. */
export function periodStart(day: IsoDate, period: Period, weekStartsOn = 1): IsoDate {
  if (period === 'week') return weekStart(day, weekStartsOn)
  if (period === 'month') return monthStart(day)
  if (period === 'quarter') return quarterStart(day)
  return yearStart(day)
}

/** "Dec 7 – 13, 2026", "December 2026", "Q4 2026", "2026" */
export function formatPeriod(day: IsoDate, period: Period, locale: string, weekStartsOn = 1): string {
  const start = periodStart(day, period, weekStartsOn)
  if (period === 'week') {
    const formatter = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    return formatter.formatRange(noonUtc(start), noonUtc(addDays(start, 6)))
  }
  if (period === 'month') return formatMonthYear(start, locale)
  if (period === 'quarter') return `Q${Math.floor(Number(start.slice(5, 7)) / 3) + 1} ${start.slice(0, 4)}`
  return start.slice(0, 4)
}

/** "Dec", "December" */
export const formatMonthName = (day: IsoDate, locale: string, width: 'short' | 'long' = 'short') =>
  capitalize(format(day, locale, { month: width }).replace('.', ''))

/** A time of day as `HH:mm` or `HH:mm:ss`, 24-hour, with no date or time zone. */
export type IsoTime = string

const pad = (n: number) => String(n).padStart(2, '0')

/** Hours, minutes and seconds of a time. */
export function timeParts(time: IsoTime): [number, number, number] {
  const [h = 0, m = 0, s = 0] = time.split(':').map(Number)
  return [h, m, s]
}

export const toIsoTime = (h: number, m: number, s: number | undefined) => `${pad(h)}:${pad(m)}${s === undefined ? '' : `:${pad(s)}`}`

/**
 * Reads a typed time: "9", "930", "9:30", "21:30:15", "9.30 pm", "12am". Returns null when it is not a time.
 * Seconds are kept only with `seconds`.
 */
export function parseTime(text: string, seconds = false): IsoTime | null {
  const match = text
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})(?:[:.h ]?(\d{2}))?(?:[:.]?(\d{2}))?\s*(a|p|am|pm|a\.m\.|p\.m\.)?$/)
  if (!match) return null
  let h = Number(match[1])
  const m = Number(match[2] ?? 0)
  const s = Number(match[3] ?? 0)
  const meridiem = match[4]?.[0]
  if (meridiem) {
    if (h < 1 || h > 12) return null
    h = (h % 12) + (meridiem === 'p' ? 12 : 0)
  }
  if (h > 23 || m > 59 || s > 59) return null
  return toIsoTime(h, m, seconds ? s : undefined)
}

/** "21:30", or "9:30 PM" with `hour12`, in the locale's style. */
export function formatTime(time: IsoTime, locale: string, options: { hour12?: boolean; seconds?: boolean } = {}) {
  const [h, m, s] = timeParts(time)
  return new Intl.DateTimeFormat(locale, {
    hour: options.hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    second: options.seconds ? '2-digit' : undefined,
    hour12: options.hour12 ?? false,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, 0, 1, h, m, s)))
}
