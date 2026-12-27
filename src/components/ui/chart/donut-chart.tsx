import { type KeyboardEvent, type ReactNode, useId, useState } from 'react'
import { cn } from '../../../lib/utils'
import { DonutPlaceholder } from './chart-skeleton'
import { type ChartColor, ChartFrame, ChartLegend, ChartPatterns, ChartTooltip, seriesColor, textureClass } from './chart-frame'
import { defaultFormatValue } from './scale'

export type DonutSlice = { label: string; value: number; color?: ChartColor }

export type DonutChartProps = {
  /** The parts of one whole. Past `maxSlices`, the smallest are folded into one "Other" slice. */
  data: DonutSlice[]
  /** The chart's accessible name, e.g. "Bookings by style". */
  label: string
  description?: string
  /** The ring's outer size in pixels. */
  size?: number
  /** At most this many slices; the rest become "Other". Five by default, the number of chart colours. */
  maxSlices?: number
  /** The number in the middle. The sum of the slices by default; `false` leaves the middle empty. */
  total?: number | false
  /** The words under the number in the middle. */
  totalText?: ReactNode
  /** The name of the slice that gathers the smallest parts. */
  otherText?: string
  formatValue?: (value: number) => string
  pattern?: boolean
  /** As in the other charts: a ring-shaped skeleton with no data, the dimmed chart and a badge during a refetch. */
  loading?: boolean
  loadingText?: string
  updatingText?: ReactNode
  emptyText?: ReactNode
  showTableText?: string
  hideTableText?: string
  keyboardLabel?: string
  /** Headings of the table view's columns. */
  tableHeaders?: [string, string, string]
  className?: string
}

/**
 * One whole split into up to five parts, with the total in the middle. For comparing close values, a bar chart reads
 * better: angles are hard to compare.
 */
export function DonutChart({
  data,
  label,
  description,
  size = 200,
  maxSlices = 5,
  total,
  totalText = 'Total',
  otherText = 'Other',
  formatValue = defaultFormatValue,
  pattern = false,
  loading,
  loadingText = 'Loading chart…',
  updatingText = 'Updating…',
  emptyText = 'No data yet',
  showTableText = 'View as table',
  hideTableText = 'Hide table',
  keyboardLabel = 'Use the left and right arrow keys to read the parts.',
  tableHeaders = ['Part', 'Value', 'Share'],
  className,
}: DonutChartProps) {
  const id = useId()
  const [active, setActive] = useState<number | null>(null)
  const positive = data.filter((slice) => slice.value > 0)
  // Colours follow the parts in the order given, never their rank; only the smallest parts past the limit fold.
  const kept = new Set([...positive].sort((a, b) => b.value - a.value).slice(0, positive.length > maxSlices ? maxSlices - 1 : maxSlices))
  const folded = positive.filter((slice) => !kept.has(slice))
  const slices: DonutSlice[] = [
    ...positive.filter((slice) => kept.has(slice)),
    ...(folded.length ? [{ label: otherText, value: folded.reduce((total, s) => total + s.value, 0), color: 'muted' as const }] : []),
  ]
  const sum = slices.reduce((a, s) => a + s.value, 0)
  const colors = slices.map((s, i) => seriesColor(i, s.color))
  const share = (v: number) => `${Math.round((v / (sum || 1)) * 100)}%`
  const announcement =
    active === null ? '' : `${slices[active].label}: ${formatValue(slices[active].value)}, ${share(slices[active].value)}`

  return (
    <ChartFrame
      label={label}
      description={description}
      height={size}
      loading={loading}
      loadingText={loadingText}
      updatingText={updatingText}
      placeholder={({ width }) => <DonutPlaceholder width={width} size={size} />}
      legendPlaceholders={Math.min(maxSlices, data.length || 4)}
      emptyText={emptyText}
      showTableText={showTableText}
      hideTableText={hideTableText}
      announcement={announcement}
      className={className}
      legendBelow
      legend={<ChartLegend items={slices.map((s, i) => ({ label: `${s.label} · ${share(s.value)}`, color: colors[i], kind: 'rect' }))} />}
      table={{ headers: tableHeaders, rows: slices.map((s) => [s.label, formatValue(s.value), share(s.value)]) }}
    >
      {({ width, descriptionId }) => {
        const outer = size / 2
        const inner = outer * 0.62
        const cx = width / 2
        const cy = size / 2
        const middle = (outer + inner) / 2
        // A 2px surface gap between slices, as an angle at the ring's middle radius.
        const gap = slices.length > 1 ? 2 / middle : 0
        let angle = -Math.PI / 2
        const arcs = slices.map((slice) => {
          const sweep = (slice.value / (sum || 1)) * Math.PI * 2
          const start = angle + gap / 2
          const end = angle + sweep - gap / 2
          angle += sweep
          return { start, end, mid: (start + end) / 2 }
        })
        const point = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
        const arcPath = ({ start, end }: { start: number; end: number }, grow = 0) => {
          if (end - start >= Math.PI * 2 - 0.001) {
            // A single full ring: two half arcs, since one arc can't start and end at the same point.
            return `M${point(outer + grow, -Math.PI / 2)} A${outer + grow} ${outer + grow} 0 1 1 ${point(outer + grow, Math.PI / 2)} A${outer + grow} ${outer + grow} 0 1 1 ${point(outer + grow, -Math.PI / 2)} M${point(inner, -Math.PI / 2)} A${inner} ${inner} 0 1 0 ${point(inner, Math.PI / 2)} A${inner} ${inner} 0 1 0 ${point(inner, -Math.PI / 2)} Z`
          }
          const large = end - start > Math.PI ? 1 : 0
          const r = outer + grow
          return `M${point(r, start)} A${r} ${r} 0 ${large} 1 ${point(r, end)} L${point(inner, end)} A${inner} ${inner} 0 ${large} 0 ${point(inner, start)} Z`
        }
        const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
          const current = active ?? 0
          const next =
            event.key === 'ArrowRight' || event.key === 'ArrowDown'
              ? (current + 1) % slices.length
              : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                ? (current - 1 + slices.length) % slices.length
                : event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? slices.length - 1
                    : null
          if (event.key === 'Escape') setActive(null)
          if (next === null) return
          event.preventDefault()
          setActive(next)
        }
        const shownTotal = total === false ? null : (total ?? sum)
        return (
          <>
            <svg width={width} height={size} aria-hidden className="block overflow-visible">
              <ChartPatterns id={id} colors={colors} />
              {/* The slices sweep in clockwise when they first appear: a mask whose stroke draws around the ring. */}
              <mask id={`${id}-sweep`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={middle}
                  fill="none"
                  stroke="white"
                  strokeWidth={outer - inner + 12}
                  pathLength={1}
                  strokeDasharray="1"
                  transform={`rotate(-90 ${cx} ${cy})`}
                  className="motion-safe:animate-chart-draw"
                />
              </mask>
              <g mask={`url(#${id}-sweep)`}>
                {arcs.map((arc, i) => (
                  <g key={slices[i].label} opacity={active !== null && active !== i ? 0.55 : 1} className="motion-safe:transition-opacity">
                    <path d={arcPath(arc, active === i ? 3 : 0)} fill={colors[i]} fillRule="evenodd" />
                    <path
                      d={arcPath(arc, active === i ? 3 : 0)}
                      fill={`url(#${id}-pattern-${i})`}
                      fillRule="evenodd"
                      className={textureClass(pattern)}
                    />
                  </g>
                ))}
              </g>
            </svg>
            {shownTotal !== null && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden>
                <span className={cn('font-display font-bold text-foreground', size >= 180 ? 'text-3xl' : 'text-xl')}>
                  {formatValue(shownTotal)}
                </span>
                <span className="text-xs text-muted-foreground">{totalText}</span>
              </div>
            )}
            {/* The plot is one keyboard stop: the arrow keys move between points and the live region reads each one. */}
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
            <div
              role="region"
              tabIndex={0}
              aria-label={`${label}. ${keyboardLabel}`}
              aria-describedby={description ? descriptionId : undefined}
              className="absolute inset-y-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              style={{ left: cx - outer, width: size }}
              onKeyDown={onKeyDown}
              onFocus={() => setActive((current) => current ?? 0)}
              onBlur={() => setActive(null)}
              onPointerMove={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                const dx = event.clientX - box.left - outer
                const dy = event.clientY - box.top - outer
                const distance = Math.hypot(dx, dy)
                if (distance < inner - 6 || distance > outer + 6) {
                  if (document.activeElement !== event.currentTarget) setActive(null)
                  return
                }
                let a = Math.atan2(dy, dx)
                if (a < -Math.PI / 2) a += Math.PI * 2
                const hit = arcs.findIndex((arc) => a >= arc.start - gap && a <= arc.end + gap)
                setActive(hit < 0 ? null : hit)
              }}
              onPointerLeave={(event) => {
                if (document.activeElement !== event.currentTarget) setActive(null)
              }}
            />
            {active !== null && (
              <ChartTooltip
                x={cx + middle * Math.cos(arcs[active].mid)}
                y={cy + middle * Math.sin(arcs[active].mid)}
                width={width}
                title={slices[active].label}
                rows={[
                  { label: share(slices[active].value), value: formatValue(slices[active].value), color: colors[active], kind: 'rect' },
                ]}
              />
            )}
          </>
        )
      }}
    </ChartFrame>
  )
}
