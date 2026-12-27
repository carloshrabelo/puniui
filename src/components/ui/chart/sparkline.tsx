import { type SVGAttributes, useId } from 'react'
import { cn } from '../../../lib/utils'
import { type ChartColor, seriesColor } from './chart-frame'

export type SparklineProps = Omit<SVGAttributes<SVGSVGElement>, 'color' | 'values'> & {
  values: readonly number[]
  /** `line`, or `area` for a soft wash under the line. */
  variant?: 'line' | 'area'
  /** The mark's colour: a chart slot, or `success` / `destructive` when the trend means good or bad. */
  color?: ChartColor
  /** A dot on the last value, the one the reader cares about. */
  showLastPoint?: boolean
  /**
   * The accessible name, e.g. "Bookings rising over 12 weeks". Without it the sparkline is decorative and hidden from
   * screen readers, so the numbers must be in the text next to it.
   */
  label?: string
  /** A thin grey placeholder line, with the Skeleton's light sweeping across it, until the values arrive. */
  loading?: boolean
}

/**
 * A word-sized trend line with no axes, for stat cards and table cells. It stretches to its box: size it with
 * `className` (e.g. `h-8 w-24`).
 */
export function Sparkline({
  values,
  variant = 'line',
  color = 'chart-1',
  showLastPoint = false,
  label,
  loading = false,
  className,
  ...props
}: SparklineProps) {
  const clipId = useId()
  const width = 100
  const height = 32
  const pad = showLastPoint ? 4 : 2
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const points = values.map((value, i) => [
    values.length > 1 ? pad + (i / (values.length - 1)) * (width - pad * 2) : width / 2,
    height - pad - ((value - min) / span) * (height - pad * 2),
  ])
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  const stroke = seriesColor(0, color)
  const last = points[points.length - 1]
  return (
    <svg
      {...props}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      aria-busy={loading || undefined}
      className={cn('block h-8 w-24 overflow-visible', className)}
    >
      {loading && (
        <>
          <defs>
            <linearGradient id={`${clipId}-band`} x1={0} x2={1} y1={0} y2={0}>
              <stop offset={0} stopColor="white" stopOpacity={0} />
              <stop offset={0.5} stopColor="white" stopOpacity={1} />
              <stop offset={1} stopColor="white" stopOpacity={0} />
            </linearGradient>
            <mask id={`${clipId}-line`}>
              <path
                d="M2 22 C 22 22, 30 12, 50 15 S 80 8, 98 10"
                fill="none"
                stroke="white"
                strokeWidth={3}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </mask>
          </defs>
          <g mask={`url(#${clipId}-line)`}>
            <rect width={width} height={height} fill="var(--neutral)" />
            <rect
              width={width * 0.4}
              height={height}
              fill={`url(#${clipId}-band)`}
              className="animate-progress-indeterminate opacity-60 motion-reduce:hidden dark:opacity-10"
              style={{ transformBox: 'fill-box' }}
            />
          </g>
        </>
      )}
      {!loading && values.length > 0 && (
        // Fades in: a drawn-in line would need dashes, which break with a stroke that doesn't scale.
        <g className="motion-safe:animate-chart-fade">
          {variant === 'area' && (
            <path
              d={`${line} L${last[0]} ${height} L${points[0][0]} ${height} Z`}
              fill={stroke}
              opacity={0.12}
              clipPath={`url(#${clipId})`}
            />
          )}
          <clipPath id={clipId}>
            <rect width={width} height={height} />
          </clipPath>
          <path
            d={line}
            fill="none"
            stroke={stroke}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {showLastPoint && (
            // A circle would stretch with the viewBox, so the dot is a zero-length line with a round cap.
            <line
              x1={last[0]}
              y1={last[1]}
              x2={last[0]}
              y2={last[1]}
              stroke={stroke}
              strokeWidth={8}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </g>
      )}
    </svg>
  )
}
