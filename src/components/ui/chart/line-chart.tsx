import { type KeyboardEvent, type PointerEvent, type ReactNode, useId, useState } from 'react'
import { LinePlaceholder } from './chart-skeleton'
import {
  type ChartColor,
  ChartFrame,
  ChartLegend,
  ChartPatterns,
  ChartTooltip,
  lineDashes,
  seriesColor,
  textureClass,
  ValueGrid,
  warnTooManySeries,
} from './chart-frame'
import { defaultFormatValue, labelIndices, linearScale, textWidth, tickFormatter } from './scale'

export type ChartDatum = Record<string, string | number | null | undefined>

export type ChartSeries = {
  /** The data field with this series' values. */
  key: string
  /** The series' name in the legend, tooltip and table. */
  label: string
  /** Overrides the slot colour picked from the series' position. */
  color?: ChartColor
}

export type ReferenceLine = { value: number; label: string }

export type CartesianChartProps = {
  /** One object per point (or category), in order. */
  data: ChartDatum[]
  /** The field with each point's position on the x axis: a date, a week, a category. */
  xKey: string
  /** The heading of that column in the table view. `xKey` with a capital by default. */
  xText?: string
  series: ChartSeries[]
  /** The chart's accessible name, e.g. "Bookings per week". */
  label: string
  /** A sentence for screen readers that says what the chart shows, e.g. "Bookings doubled since March". */
  description?: string
  /** The plot's height in pixels; the width follows the container. */
  height?: number
  /** Formats values in the tooltip, the direct labels and the table. In full by default. */
  formatValue?: (value: number) => string
  /** Formats the x values on the axis, the tooltip and the table. */
  formatX?: (value: string | number) => string
  /** Locale of the axis numbers. */
  locale?: string
  /** Lines across the plot for a target, a limit or an average, each ending in its name and number. */
  referenceLines?: ReferenceLine[]
  /** Hatched fills and dashed lines, so series can be told apart without colour. On by itself in forced-colours mode. */
  pattern?: boolean
  /**
   * With no data yet: a skeleton shaped like the chart. With data (a refetch): the chart stays, dimmed, with an
   * `updatingText` badge. Either way the chart is `aria-busy` and screen readers hear `loadingText` once.
   */
  loading?: boolean
  /** Said once by screen readers when loading starts. */
  loadingText?: string
  /** The badge shown while data that is already on screen is refreshed. */
  updatingText?: ReactNode
  emptyText?: ReactNode
  showTableText?: string
  hideTableText?: string
  /** Added to the plot's accessible name, to say how to move between points. */
  keyboardLabel?: string
  className?: string
}

export type LineChartProps = CartesianChartProps & {
  /** `area` adds a soft wash under each line. */
  variant?: 'line' | 'area'
}

const value = (datum: ChartDatum, key: string) => {
  const v = datum[key]
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}

/**
 * Change over time for one to five series on one value axis, with a crosshair and tooltip on hover, touch and keyboard.
 * Two or more series get a legend, and up to four are also named at their line ends when there is room.
 */
export function LineChart({
  data,
  xKey,
  series,
  label,
  description,
  height = 240,
  variant = 'line',
  formatValue = defaultFormatValue,
  formatX = String,
  xText = capitalize(xKey),
  locale,
  referenceLines = [],
  pattern = false,
  loading,
  loadingText = 'Loading chart…',
  updatingText = 'Updating…',
  emptyText = 'No data yet',
  showTableText = 'View as table',
  hideTableText = 'Hide table',
  keyboardLabel = 'Use the left and right arrow keys to read the values.',
  className,
}: LineChartProps) {
  warnTooManySeries(series.length, 'LineChart')
  const id = useId()
  const [active, setActive] = useState<number | null>(null)
  const colors = series.map((s, i) => seriesColor(i, s.color))
  const xLabel = (i: number) => formatX(data[i]?.[xKey] ?? '')
  const lineKind = variant === 'area' ? 'rect' : 'line'

  const announcement =
    active === null
      ? ''
      : `${xLabel(active)}: ${series.map((s) => `${s.label} ${formatNumber(value(data[active], s.key), formatValue)}`).join(', ')}`

  return (
    <ChartFrame
      label={label}
      description={description}
      height={height}
      loading={loading}
      loadingText={loadingText}
      updatingText={updatingText}
      placeholder={(size) => <LinePlaceholder {...size} area={variant === 'area'} />}
      legendPlaceholders={series.length > 1 ? series.length : 0}
      emptyText={emptyText}
      showTableText={showTableText}
      hideTableText={hideTableText}
      announcement={announcement}
      className={className}
      legend={
        series.length > 1 ? (
          <ChartLegend
            items={series.map((s, i) => ({ label: s.label, color: colors[i], kind: lineKind, dash: pattern ? lineDashes[i] : undefined }))}
          />
        ) : undefined
      }
      table={{
        headers: [xText, ...series.map((s) => s.label)],
        rows: data.map((datum, i) => [xLabel(i), ...series.map((s) => formatNumber(value(datum, s.key), formatValue))]),
      }}
    >
      {({ width, descriptionId }) => {
        const values = data.flatMap((d) => series.map((s) => value(d, s.key))).filter((v): v is number => v !== null)
        const probe = linearScale([...values, ...referenceLines.map((r) => r.value)], [0, 1], { includeZero: variant === 'area' })
        const format = tickFormatter(probe.ticks, locale)
        const left = Math.max(...probe.ticks.map((t) => textWidth(format(t), 11))) + 12
        const top = 12
        const bottom = height - 26
        // Direct labels at the line ends: only for 2–4 series, with room on the right, and when the ends sit apart.
        const endLabelsWidth = Math.max(...series.map((s) => textWidth(s.label))) + 14
        let right = width - 12
        const y = linearScale(values.concat(referenceLines.map((r) => r.value)), [bottom, top], { includeZero: variant === 'area' })
        const lastIndex = data.length - 1
        const ends = series.map((s) => value(data[lastIndex], s.key))
        const endYs = ends.map((v) => (v === null ? null : y(v)))
        const sortedEnds = endYs.filter((v): v is number => v !== null).sort((a, b) => a - b)
        const apart = sortedEnds.every((v, i) => i === 0 || v - sortedEnds[i - 1] >= 14)
        const directLabels = series.length >= 2 && series.length <= 4 && apart && width - endLabelsWidth - left >= 240
        if (directLabels) right = width - endLabelsWidth
        const plotWidth = right - left
        const x = (i: number) => (data.length > 1 ? left + (i / lastIndex) * plotWidth : left + plotWidth / 2)
        const shown = labelIndices(data.length, plotWidth, Math.max(56, ...data.map((_, i) => textWidth(xLabel(i), 11) + 12)))

        const paths = series.map((s) => {
          let d = ''
          let pen = false
          data.forEach((datum, i) => {
            const v = value(datum, s.key)
            if (v === null) {
              pen = false
              return
            }
            d += `${pen ? 'L' : 'M'}${x(i).toFixed(2)} ${y(v).toFixed(2)}`
            pen = true
          })
          return d
        })

        const pick = (event: PointerEvent<HTMLDivElement>) => {
          const offset = event.clientX - event.currentTarget.getBoundingClientRect().left
          const i = data.length > 1 ? Math.round(((offset - left) / plotWidth) * lastIndex) : 0
          setActive(Math.min(lastIndex, Math.max(0, i)))
        }
        const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
          const current = active ?? lastIndex
          const next =
            event.key === 'ArrowRight'
              ? current + 1
              : event.key === 'ArrowLeft'
                ? current - 1
                : event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? lastIndex
                    : null
          if (event.key === 'Escape') setActive(null)
          if (next === null) return
          event.preventDefault()
          setActive(Math.min(lastIndex, Math.max(0, next)))
        }

        return (
          <>
            <svg width={width} height={height} aria-hidden className="block overflow-visible">
              <ChartPatterns id={id} colors={colors} />
              <ValueGrid ticks={y.ticks} y={y} left={left} right={right} format={format} />
              {shown.map((i) => (
                <text
                  key={i}
                  x={x(i)}
                  y={height - 6}
                  textAnchor={data.length > 1 && i === 0 ? 'start' : data.length > 1 && i === lastIndex ? 'end' : 'middle'}
                  className="fill-muted-foreground text-[11px]"
                >
                  {xLabel(i)}
                </text>
              ))}
              {variant === 'area' &&
                series.map((s, i) => {
                  const firstIndex = data.findIndex((d) => value(d, s.key) !== null)
                  const lastValue = data.findLastIndex((d) => value(d, s.key) !== null)
                  if (firstIndex < 0) return null
                  const area = `${paths[i]} L${x(lastValue)} ${y(0)} L${x(firstIndex)} ${y(0)} Z`
                  return (
                    <g key={s.key} className="motion-safe:animate-chart-fade" style={{ animationDelay: '200ms' }}>
                      <path d={area} fill={colors[i]} opacity={0.1} />
                      <path d={area} fill={`url(#${id}-pattern-${i})`} opacity={0.35} className={textureClass(pattern)} />
                    </g>
                  )
                })}
              {referenceLines.map((line) => (
                <g key={line.label}>
                  <line
                    x1={left}
                    x2={right}
                    y1={y(line.value)}
                    y2={y(line.value)}
                    stroke="var(--muted-foreground)"
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={left + 4}
                    y={y(line.value) - 5}
                    paintOrder="stroke"
                    stroke="var(--chart-surface)"
                    strokeWidth={4}
                    className="fill-muted-foreground text-[11px] font-bold"
                  >
                    {line.label} {formatValue(line.value)}
                  </text>
                </g>
              ))}
              {series.map((s, i) => (
                <path
                  key={s.key}
                  d={paths[i]}
                  fill="none"
                  stroke={colors[i]}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  // Without patterns, the line draws itself from left to right when it first appears.
                  pathLength={pattern ? undefined : 1}
                  strokeDasharray={pattern ? lineDashes[i] || undefined : '1'}
                  className={pattern ? undefined : 'motion-safe:animate-chart-draw'}
                  style={{ animationDelay: `${i * 60}ms` }}
                />
              ))}
              {directLabels &&
                series.map((s, i) =>
                  endYs[i] === null ? null : (
                    <text key={s.key} x={right + 10} y={endYs[i]} dy="0.32em" className="fill-foreground text-xs font-bold">
                      {s.label}
                    </text>
                  ),
                )}
              {active !== null && (
                <g>
                  <line x1={x(active)} x2={x(active)} y1={top} y2={bottom} stroke="var(--chart-axis)" strokeWidth={1} />
                  {series.map((s, i) => {
                    const v = value(data[active], s.key)
                    return v === null ? null : (
                      <circle key={s.key} cx={x(active)} cy={y(v)} r={5} fill={colors[i]} stroke="var(--chart-surface)" strokeWidth={2} />
                    )
                  })}
                </g>
              )}
            </svg>
            {/* The plot is one keyboard stop: the arrow keys move between points and the live region reads each one. */}
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
            <div
              role="region"
              tabIndex={0}
              aria-label={`${label}. ${keyboardLabel}`}
              aria-describedby={description ? descriptionId : undefined}
              className="absolute inset-0 cursor-crosshair touch-pan-y rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onPointerMove={pick}
              onPointerDown={pick}
              onPointerLeave={(event) => {
                if (document.activeElement !== event.currentTarget) setActive(null)
              }}
              onFocus={() => setActive((current) => current ?? lastIndex)}
              onBlur={() => setActive(null)}
              onKeyDown={onKeyDown}
            />
            {active !== null && (
              <ChartTooltip
                x={x(active)}
                y={top}
                width={width}
                title={xLabel(active)}
                rows={series.map((s, i) => ({
                  label: s.label,
                  value: formatNumber(value(data[active], s.key), formatValue),
                  color: colors[i],
                  kind: lineKind,
                }))}
              />
            )}
          </>
        )
      }}
    </ChartFrame>
  )
}

/** A LineChart with a soft wash under each line: for one total over time, or a few series that don't overlap much. */
export function AreaChart(props: CartesianChartProps) {
  return <LineChart {...props} variant="area" />
}

export const formatNumber = (v: number | null, format: (value: number) => string) => (v === null ? '–' : format(v))

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
