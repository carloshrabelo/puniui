import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { ArrowDownIcon, ArrowUpIcon } from './icons'
import { Skeleton } from './skeleton'

export type StatisticProps = {
  /** What the number is, above it. */
  title?: ReactNode
  value: number | string
  /** Digits after the decimal point (numbers only). */
  precision?: number
  /** Before the value, e.g. a currency sign or an icon. */
  prefix?: ReactNode
  /** After the value, e.g. a unit. */
  suffix?: ReactNode
  /** Locale of the number format, e.g. `pt-PT`. The browser's by default. */
  locale?: string
  /** Formats the value yourself; replaces `precision` and `locale`. */
  formatter?: (value: number | string) => ReactNode
  /** Colours the value and adds an arrow: `up` in success green, `down` in error red. */
  trend?: 'up' | 'down'
  /** Shows a placeholder instead of the value. */
  loading?: boolean
  className?: string
  valueClassName?: string
}

function formatNumber(value: number | string, precision?: number, locale?: string) {
  if (typeof value !== 'number') return value
  return new Intl.NumberFormat(locale, { minimumFractionDigits: precision, maximumFractionDigits: precision ?? 20 }).format(value)
}

/** A number to notice: a title over a large value, with a prefix, a suffix and a trend. */
export function Statistic({
  title,
  value,
  precision,
  prefix,
  suffix,
  locale,
  formatter,
  trend,
  loading = false,
  className,
  valueClassName,
}: StatisticProps) {
  const Arrow = trend === 'up' ? ArrowUpIcon : trend === 'down' ? ArrowDownIcon : null
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {title !== undefined && <div className="text-sm font-semibold text-muted-foreground">{title}</div>}
      {loading ? (
        <Skeleton className="h-9 w-32" />
      ) : (
        <div
          className={cn(
            'flex items-baseline gap-1 font-display text-3xl font-bold tabular-nums',
            trend === 'up' && 'text-success-ink',
            trend === 'down' && 'text-destructive-ink',
            valueClassName,
          )}
        >
          {Arrow && <Arrow className="size-6 self-center" />}
          {prefix !== undefined && <span className="text-2xl">{prefix}</span>}
          <span>{formatter ? formatter(value) : formatNumber(value, precision, locale)}</span>
          {suffix !== undefined && <span className="text-lg text-muted-foreground">{suffix}</span>}
        </div>
      )}
    </div>
  )
}

const pad = (n: number, length = 2) => String(n).padStart(length, '0')

/**
 * Formats a duration in milliseconds. Tokens: `D` days, `H` hours, `m` minutes, `s` seconds, `S` milliseconds; doubled
 * (`HH`) for a leading zero, `SSS` for three digits. The largest unit in the format takes the rest, so `HH:mm:ss`
 * shows 49 hours as 49. Text in square brackets stays as it is.
 */
export function formatDuration(ms: number, format: string) {
  let rest = Math.max(0, ms)
  const units: [string, number][] = [
    ['D', 86_400_000],
    ['H', 3_600_000],
    ['m', 60_000],
    ['s', 1000],
    ['S', 1],
  ]
  const values: Record<string, number> = {}
  for (const [token, size] of units)
    if (format.replace(/\[[^\]]*\]/g, '').includes(token)) {
      values[token] = Math.floor(rest / size)
      rest -= values[token] * size
    }
  return format.replace(/\[([^\]]*)\]|D+|H+|m+|s+|S+/g, (match, literal: string | undefined) => {
    if (literal !== undefined) return literal
    const value = values[match[0]] ?? 0
    return match[0] === 'S'
      ? pad(Math.floor(value / 10 ** (3 - Math.min(3, match.length))), Math.min(3, match.length))
      : pad(value, match.length)
  })
}

/** Text for screen readers, e.g. "2 hours 5 minutes left". */
function spokenDuration(ms: number) {
  const total = Math.ceil(ms / 1000)
  const parts: string[] = []
  const days = Math.floor(total / 86_400)
  const hours = Math.floor((total % 86_400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const add = (n: number, unit: string) => n > 0 && parts.push(`${n} ${unit}${n === 1 ? '' : 's'}`)
  add(days, 'day')
  add(hours, 'hour')
  add(minutes, 'minute')
  if (total < 60) add(seconds, 'second')
  return `${parts.join(' ')} left`
}

/** When the countdown is worth announcing: each minute, then at 30 and 10 seconds. */
function announcement(ms: number, finishedText: string) {
  if (ms <= 0) return finishedText
  const seconds = Math.ceil(ms / 1000)
  if (seconds > 60) return spokenDuration(Math.ceil(seconds / 60) * 60_000)
  if (seconds > 30) return spokenDuration(60_000)
  if (seconds > 10) return spokenDuration(30_000)
  return spokenDuration(10_000)
}

export type CountdownProps = Omit<StatisticProps, 'value' | 'precision' | 'locale' | 'formatter' | 'trend'> & {
  /** The moment it counts down to: a timestamp in ms or a Date. */
  value: number | Date
  /** See `formatDuration`. */
  format?: string
  /** Called once when it reaches zero. */
  onFinish?: () => void
  /** Announced to screen readers at zero. */
  finishedText?: string
}

/**
 * Counts down to a moment. Screen readers hear the time left each minute, then at 30 and 10 seconds, rather than every
 * second.
 */
export function Countdown({ value, format = 'HH:mm:ss', onFinish, finishedText = 'Time is up', ...props }: CountdownProps) {
  const target = typeof value === 'number' ? value : value.getTime()
  const [now, setNow] = useState(() => Date.now())
  const finished = useRef(false)
  const onFinishRef = useRef(onFinish)
  onFinishRef.current = onFinish

  useEffect(() => {
    finished.current = target <= Date.now()
    const tick = format.includes('S') ? 50 : 1000
    const id = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= target) {
        window.clearInterval(id)
        if (!finished.current) {
          finished.current = true
          onFinishRef.current?.()
        }
      }
    }, tick)
    return () => window.clearInterval(id)
  }, [target, format])

  const left = Math.max(0, target - now)
  return (
    <div role="timer" aria-live="off">
      <Statistic {...props} value={formatDuration(left, format)} />
      <span className="sr-only" aria-live="polite">
        {announcement(left, finishedText)}
      </span>
    </div>
  )
}

Statistic.Countdown = Countdown
