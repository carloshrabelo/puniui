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
