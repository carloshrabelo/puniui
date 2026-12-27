import { type CSSProperties, type KeyboardEvent, useId, useState } from 'react'
import { BarPlaceholder } from './chart-skeleton'
import {
  ChartFrame,
  ChartLegend,
  ChartPatterns,
  ChartTooltip,
  seriesColor,
  textureClass,
  ValueGrid,
  warnTooManySeries,
} from './chart-frame'
import { capitalize, type CartesianChartProps, type ChartDatum, formatNumber } from './line-chart'
import { defaultFormatValue, labelIndices, linearScale, textWidth, tickFormatter, truncate } from './scale'

export type BarChartProps = CartesianChartProps & {
  /** `vertical` columns, or `horizontal` bars, which suit long category names. */
  orientation?: 'vertical' | 'horizontal'
  /** Stacks the series in one bar per category instead of side by side. */
  stacked?: boolean
  /** Prints each bar's value at its end, when there is one series and the bars aren't stacked. */
  showValues?: boolean
}

const value = (datum: ChartDatum, key: string) => {
  const v = datum[key]
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

const GAP = 2
const MAX_THICKNESS = 24
const RADIUS = 4

/**
 * A bar whose data end has 4px rounded corners and whose baseline end is square. `end` is the side the value grows
 * towards: `top`/`bottom` for columns, `right`/`left` for bars.
 */
function barPath(x: number, y: number, w: number, h: number, end: 'top' | 'bottom' | 'left' | 'right' | 'none') {
  if (w <= 0 || h <= 0) return ''
  const r =
    end === 'none' ? 0 : Math.min(RADIUS, end === 'top' || end === 'bottom' ? w / 2 : h / 2, end === 'top' || end === 'bottom' ? h : w)
  const [tl, tr, br, bl] =
    end === 'top'
      ? [r, r, 0, 0]
      : end === 'bottom'
        ? [0, 0, r, r]
        : end === 'right'
          ? [0, r, r, 0]
          : end === 'left'
            ? [r, 0, 0, r]
            : [0, 0, 0, 0]
  return [
    `M${x + tl} ${y}`,
    `H${x + w - tr}`,
    tr ? `Q${x + w} ${y} ${x + w} ${y + tr}` : '',
    `V${y + h - br}`,
    br ? `Q${x + w} ${y + h} ${x + w - br} ${y + h}` : '',
    `H${x + bl}`,
    bl ? `Q${x} ${y + h} ${x} ${y + h - bl}` : '',
    `V${y + tl}`,
    tl ? `Q${x} ${y} ${x + tl} ${y}` : '',
    'Z',
  ].join(' ')
}

type Bar = {
  category: number
  series: number
  x: number
  y: number
  w: number
  h: number
  end: 'top' | 'bottom' | 'left' | 'right' | 'none'
  value: number
}

/**
 * Compares amounts across categories, for one to five series side by side or stacked. Bars are at most 24px thick and
 * grow from one baseline; each bar answers hover, touch and the arrow keys with a tooltip.
 */
export function BarChart({
  data,
  xKey,
  xText = capitalize(xKey),
  series,
  label,
  description,
  height,
  orientation = 'vertical',
  stacked = false,
  showValues = false,
  formatValue = defaultFormatValue,
  formatX = String,
  locale,
  referenceLines = [],
  pattern = false,
  loading,
  loadingText = 'Loading chart…',
  updatingText = 'Updating…',
  emptyText = 'No data yet',
  showTableText = 'View as table',
  hideTableText = 'Hide table',
  keyboardLabel = 'Use the arrow keys to read the values.',
  className,
}: BarChartProps) {
  warnTooManySeries(series.length, 'BarChart')
  const id = useId()
  const [active, setActive] = useState<{ category: number; series: number } | null>(null)
  const colors = series.map((s, i) => seriesColor(i, s.color))
  const horizontal = orientation === 'horizontal'
  const category = (i: number) => formatX(data[i]?.[xKey] ?? '')
  const chartHeight = height ?? (horizontal ? data.length * (stacked ? 36 : Math.max(36, series.length * 18 + 14)) + 32 : 240)

  const announcement =
    active === null
      ? ''
      : `${category(active.category)}, ${series[active.series].label}: ${formatValue(value(data[active.category], series[active.series].key))}`

  return (
    <ChartFrame
      label={label}
      description={description}
      height={chartHeight}
      loading={loading}
      loadingText={loadingText}
      updatingText={updatingText}
      placeholder={(size) => <BarPlaceholder {...size} count={data.length || 6} horizontal={horizontal} />}
      legendPlaceholders={series.length > 1 ? series.length : 0}
      emptyText={emptyText}
      showTableText={showTableText}
      hideTableText={hideTableText}
      announcement={announcement}
      className={className}
      legend={
        series.length > 1 ? <ChartLegend items={series.map((s, i) => ({ label: s.label, color: colors[i], kind: 'rect' }))} /> : undefined
      }
      table={{
        headers: [xText, ...series.map((s) => s.label)],
        rows: data.map((datum, i) => [category(i), ...series.map((s) => formatNumber(value(datum, s.key), formatValue))]),
      }}
    >
      {({ width, height: h, descriptionId }) => {
        // Value extent: per series, or per category sum (positive and negative parts apart) when stacked.
        const extent = data.flatMap((d) => {
          if (!stacked) return series.map((s) => value(d, s.key))
          const parts = series.map((s) => value(d, s.key))
          return [parts.filter((v) => v > 0).reduce((a, b) => a + b, 0), parts.filter((v) => v < 0).reduce((a, b) => a + b, 0)]
        })
        const probe = linearScale([...extent, ...referenceLines.map((r) => r.value)], [0, 1])
        const format = tickFormatter(probe.ticks, locale)
        const valueLabelRoom =
          showValues && series.length === 1 && !stacked ? Math.max(...extent.map((v) => textWidth(formatValue(v)))) + 8 : 0

        let left: number
        let right: number
        let top: number
        let bottom: number
        if (horizontal) {
          left = Math.min(width * 0.4, Math.max(...data.map((_, i) => textWidth(category(i)))) + 12)
          right = width - 12 - valueLabelRoom
          top = 4
          bottom = h - 24
        } else {
          left = Math.max(...probe.ticks.map((t) => textWidth(format(t), 11))) + 12
          right = width - 12
          top = 12 + (valueLabelRoom ? 14 : 0)
          bottom = h - 26
        }
        const v = horizontal
          ? linearScale([...extent, ...referenceLines.map((r) => r.value)], [left, right], {
              // Fewer ticks on a narrow axis, so their labels don't touch.
              count: Math.max(2, Math.min(5, Math.floor((right - left) / 64))),
            })
          : linearScale([...extent, ...referenceLines.map((r) => r.value)], [bottom, top])
        const band = (horizontal ? bottom - top : right - left) / Math.max(1, data.length)
        const groups = stacked ? 1 : series.length
        const thickness = Math.max(2, Math.min(MAX_THICKNESS, (band * 0.7 - GAP * (groups - 1)) / groups))
        const groupWidth = thickness * groups + GAP * (groups - 1)

        const bars: Bar[] = []
        data.forEach((datum, c) => {
          const start = (horizontal ? top : left) + c * band + (band - groupWidth) / 2
          let positive = 0
          let negative = 0
          series.forEach((s, si) => {
            const amount = value(datum, s.key)
            const offset = stacked ? start : start + si * (thickness + GAP)
            let from: number
            let to: number
            if (stacked) {
              const base = amount >= 0 ? positive : negative
              from = base
              to = base + amount
              if (amount >= 0) positive = to
              else negative = to
            } else {
              from = 0
              to = amount
            }
            const a = v(from)
            const b = v(to)
            // Stacked segments are separated by a 2px surface gap, taken from the outer end of each segment.
            const shrink = stacked && from !== 0 ? GAP : 0
            if (horizontal) {
              const x0 = Math.min(a, b) + (amount >= 0 ? shrink : 0)
              const x1 = Math.max(a, b) - (amount < 0 ? shrink : 0)
              bars.push({
                category: c,
                series: si,
                x: x0,
                y: offset,
                w: x1 - x0,
                h: thickness,
                end: amount >= 0 ? 'right' : 'left',
                value: amount,
              })
            } else {
              const y0 = Math.min(a, b) + (amount < 0 ? shrink : 0)
              const y1 = Math.max(a, b) - (amount >= 0 ? shrink : 0)
              bars.push({
                category: c,
                series: si,
                x: offset,
                y: y0,
                w: thickness,
                h: y1 - y0,
                end: amount >= 0 ? 'top' : 'bottom',
                value: amount,
              })
            }
          })
        })
        // In a stack only the outermost segment on each side gets the rounded data end.
        if (stacked)
          for (const bar of bars) {
            const sameSide = bars.filter(
              (b) => b.category === bar.category && Math.sign(b.value || 1) === Math.sign(bar.value || 1) && b.value !== 0,
            )
            if (sameSide[sameSide.length - 1] !== bar) bar.end = 'none'
          }

        const shownCategories = horizontal
          ? data.map((_, i) => i)
          : labelIndices(data.length, right - left, Math.max(48, ...data.map((_, i) => textWidth(category(i), 11) + 10)))
        const activeBar = active && bars.find((b) => b.category === active.category && b.series === active.series)

        const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
          const current = active ?? { category: 0, series: 0 }
          const [next, across] = horizontal ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight', 'ArrowUp']
          const [previous, back] = horizontal ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft', 'ArrowDown']
          let { category: c, series: s } = current
          if (event.key === next) c += 1
          else if (event.key === previous) c -= 1
          else if (event.key === across) s += 1
          else if (event.key === back) s -= 1
          else if (event.key === 'Home') c = 0
          else if (event.key === 'End') c = data.length - 1
          else if (event.key === 'Escape') return setActive(null)
          else return
          event.preventDefault()
          setActive({ category: Math.min(data.length - 1, Math.max(0, c)), series: Math.min(series.length - 1, Math.max(0, s)) })
        }

        return (
          <>
            <svg width={width} height={h} aria-hidden className="block overflow-visible">
              <ChartPatterns id={id} colors={colors} />
              {horizontal ? (
                <g>
                  {v.ticks.map((tick) => (
                    <g key={tick}>
                      <line
                        x1={v(tick)}
                        x2={v(tick)}
                        y1={top}
                        y2={bottom}
                        stroke={tick === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                      />
                      <text x={v(tick)} y={h - 6} textAnchor="middle" className="fill-muted-foreground text-[11px] tabular-nums">
                        {format(tick)}
                      </text>
                    </g>
                  ))}
                  {shownCategories.map((c) => (
                    <text
                      key={c}
                      x={left - 8}
                      y={top + c * band + band / 2}
                      dy="0.32em"
                      textAnchor="end"
                      className="fill-foreground text-xs"
                    >
                      {truncate(category(c), left - 12)}
                    </text>
                  ))}
                </g>
              ) : (
                <>
                  <ValueGrid ticks={v.ticks} y={v} left={left} right={right} format={format} />
                  {shownCategories.map((c) => (
                    <text
                      key={c}
                      x={left + c * band + band / 2}
                      y={h - 6}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[11px]"
                    >
                      {category(c)}
                    </text>
                  ))}
                </>
              )}
              {bars.map((bar) => {
                const d = barPath(bar.x, bar.y, bar.w, bar.h, bar.end)
                const dim = active !== null && active.category !== bar.category
                // Bars grow from the baseline when they first appear, one category after the other.
                const grow = {
                  transformBox: 'fill-box',
                  transformOrigin: {
                    top: '50% 100%',
                    bottom: '50% 0',
                    right: '0 50%',
                    left: '100% 50%',
                    none: horizontal ? '0 50%' : '50% 100%',
                  }[bar.end],
                  '--chart-grow-x': horizontal ? 0 : 1,
                  '--chart-grow-y': horizontal ? 1 : 0,
                  animationDelay: `${bar.category * 40}ms`,
                } as CSSProperties
                return (
                  <g key={`${bar.category}-${bar.series}`} opacity={dim ? 0.55 : 1} className="motion-safe:transition-opacity">
                    <g className="motion-safe:animate-chart-grow" style={grow}>
                      <path d={d} fill={colors[bar.series]} />
                      <path d={d} fill={`url(#${id}-pattern-${bar.series})`} className={textureClass(pattern)} />
                    </g>
                    {showValues && series.length === 1 && !stacked && (
                      <text
                        x={horizontal ? bar.x + bar.w + 6 : bar.x + bar.w / 2}
                        y={horizontal ? bar.y + bar.h / 2 : bar.y - 6}
                        dy={horizontal ? '0.32em' : undefined}
                        textAnchor={horizontal ? 'start' : 'middle'}
                        className="fill-foreground text-[11px] font-bold tabular-nums"
                      >
                        {formatValue(bar.value)}
                      </text>
                    )}
                  </g>
                )
              })}
              {referenceLines.map((line) =>
                horizontal ? (
                  <g key={line.label}>
                    <line
                      x1={v(line.value)}
                      x2={v(line.value)}
                      y1={top}
                      y2={bottom}
                      stroke="var(--muted-foreground)"
                      strokeWidth={1.5}
                      strokeDasharray="6 4"
                    />
                    <text x={v(line.value) + 4} y={top + 10} className="fill-muted-foreground text-[11px] font-bold">
                      {line.label} {formatValue(line.value)}
                    </text>
                  </g>
                ) : (
                  <g key={line.label}>
                    <line
                      x1={left}
                      x2={right}
                      y1={v(line.value)}
                      y2={v(line.value)}
                      stroke="var(--muted-foreground)"
                      strokeWidth={1.5}
                      strokeDasharray="6 4"
                    />
                    <text
                      x={left + 4}
                      y={v(line.value) - 5}
                      paintOrder="stroke"
                      stroke="var(--chart-surface)"
                      strokeWidth={4}
                      className="fill-muted-foreground text-[11px] font-bold"
                    >
                      {line.label} {formatValue(line.value)}
                    </text>
                  </g>
                ),
              )}
              {activeBar && (
                <path
                  d={barPath(activeBar.x - 1, activeBar.y - 1, activeBar.w + 2, activeBar.h + 2, activeBar.end)}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                />
              )}
            </svg>
            {/* Hit areas: the whole slot of each bar, bigger than the bar itself. */}
            {/* The plot is one keyboard stop: the arrow keys move between points and the live region reads each one. */}
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
            <div
              role="region"
              tabIndex={0}
              aria-label={`${label}. ${keyboardLabel}`}
              aria-describedby={description ? descriptionId : undefined}
              className="absolute inset-0 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onKeyDown={onKeyDown}
              onFocus={() => setActive((current) => current ?? { category: 0, series: 0 })}
              onBlur={() => setActive(null)}
              onPointerLeave={(event) => {
                if (document.activeElement !== event.currentTarget) setActive(null)
              }}
            >
              {bars.map((bar) => {
                const slot = stacked ? groupWidth : thickness + GAP
                const style = horizontal
                  ? { left, width: right - left, top: bar.y - (slot - bar.h) / 2, height: Math.max(slot, 8) }
                  : { top, height: bottom - top, left: bar.x - (slot - bar.w) / 2, width: Math.max(slot, 8) }
                const segment = stacked
                  ? horizontal
                    ? { left: bar.x, width: Math.max(bar.w, 8) }
                    : { top: bar.y, height: Math.max(bar.h, 8) }
                  : {}
                return (
                  <div
                    key={`${bar.category}-${bar.series}`}
                    className="absolute"
                    style={{ ...style, ...segment }}
                    onPointerEnter={() => setActive({ category: bar.category, series: bar.series })}
                    onPointerDown={() => setActive({ category: bar.category, series: bar.series })}
                  />
                )
              })}
            </div>
            {activeBar && active && (
              <ChartTooltip
                x={horizontal ? Math.max(activeBar.x, activeBar.x + activeBar.w) : activeBar.x + activeBar.w}
                y={horizontal ? activeBar.y - 8 : Math.max(0, activeBar.y - 8)}
                width={width}
                title={category(active.category)}
                rows={series.map((s, i) => ({
                  label: s.label,
                  value: formatValue(value(data[active.category], s.key)),
                  color: colors[i],
                  kind: 'rect',
                  active: series.length > 1 ? i === active.series : undefined,
                }))}
              />
            )}
          </>
        )
      }}
    </ChartFrame>
  )
}
