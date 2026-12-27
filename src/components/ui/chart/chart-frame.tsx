import { type CSSProperties, type ReactNode, useId, useState } from 'react'
import { useElementSize } from '../../../hooks/use-element-size'
import { cn } from '../../../lib/utils'
import { Button } from '../button'
import { Empty } from '../empty'
import { Skeleton } from '../skeleton'
import { Spinner } from '../spinner'
import { Table, TableCell, TableHeadCell } from '../table'
import { VisuallyHidden } from '../visually-hidden'

// ---------------------------------------------------------------------------------------------------------------------
// Colours

/**
 * A mark's colour. `chart-1`…`chart-5` are the categorical slots (theme tokens `--chart-1`…`--chart-5`, checked for
 * colour-blind separation and contrast in light and dark, in this order). The status colours are for marks that mean a
 * state (a trend that is good or bad), never for "series 4"; `muted` is for de-emphasised marks.
 */
export type ChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'primary' | 'success' | 'destructive' | 'muted'

const colorVars: Record<ChartColor, string> = {
  'chart-1': 'var(--chart-1)',
  'chart-2': 'var(--chart-2)',
  'chart-3': 'var(--chart-3)',
  'chart-4': 'var(--chart-4)',
  'chart-5': 'var(--chart-5)',
  primary: 'var(--primary-ink)',
  success: 'var(--success-ink)',
  destructive: 'var(--destructive-ink)',
  muted: 'var(--muted-foreground)',
}

/** How many categorical slots there are. Series past these are drawn in `muted`: hues are never cycled. */
export const CHART_SLOTS = 5

/** The CSS colour of a series: its own `color`, else the slot of its position. */
export function seriesColor(index: number, color?: ChartColor) {
  return colorVars[color ?? (index < CHART_SLOTS ? (`chart-${index + 1}` as ChartColor) : 'muted')]
}

const warned = new Set<string>()

/** Warns once per chart type when a chart gets more series than slots. */
export function warnTooManySeries(count: number, chart: string) {
  if (count <= CHART_SLOTS || warned.has(chart)) return
  warned.add(chart)
  console.warn(`${chart}: ${count} series, but there are ${CHART_SLOTS} chart colours. Fold the rest into "Other" or use small multiples.`)
}

// ---------------------------------------------------------------------------------------------------------------------
// Texture: the backup channel for colour-blind readers, print and forced colours

/** Hatch patterns, one per colour: lines at 45° for even slots and 135° for odd ones, in a darker step of the fill. */
export function ChartPatterns({ id, colors }: { id: string; colors: string[] }) {
  return (
    <defs>
      {colors.map((color, i) => (
        <pattern
          key={i}
          id={`${id}-pattern-${i}`}
          width={6}
          height={6}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${i % 2 ? 135 : 45})`}
        >
          <rect width={6} height={6} fill={color} />
          <line x1={0} y1={0} x2={0} y2={6} strokeWidth={2.5} style={{ stroke: `color-mix(in oklab, ${color} 55%, black)` }} />
        </pattern>
      ))}
    </defs>
  )
}

/**
 * The classes that show a texture overlay: always with `pattern`, otherwise only in forced-colours mode (Windows high
 * contrast), where the colours are replaced.
 */
export const textureClass = (pattern: boolean) => (pattern ? undefined : 'hidden forced-colors:inline')

/** Line dashes that tell series apart without colour, used with `pattern`. */
export const lineDashes = ['', '8 4', '2 4', '10 4 2 4', '4 4']

// ---------------------------------------------------------------------------------------------------------------------
// Legend

export type LegendItem = { label: string; color: string; kind: 'line' | 'rect'; dash?: string }

/** The series' names with a key that mirrors the mark: a short line for lines, a square for bars, areas and slices. */
export function ChartLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <Key color={item.color} kind={item.kind} dash={item.dash} />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

function Key({ color, kind, dash }: { color: string; kind: 'line' | 'rect'; dash?: string }) {
  return (
    <svg width={14} height={10} aria-hidden className="shrink-0">
      {kind === 'line' ? (
        <line x1={1} y1={5} x2={13} y2={5} stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={dash || undefined} />
      ) : (
        <rect x={2} y={0} width={10} height={10} rx={2} fill={color} />
      )}
    </svg>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Tooltip

export type TooltipRow = { label: string; value: string; color: string; kind: 'line' | 'rect'; active?: boolean }

/**
 * The readout at the pointer (or the focused point): the title, then one row per series, value first. Kept inside the
 * chart's box: it flips to the left of `x` when it would overflow on the right.
 */
export function ChartTooltip({ x, y, width, title, rows }: { x: number; y: number; width: number; title: string; rows: TooltipRow[] }) {
  const [size, setSize] = useState(0)
  // Measured on every render, since the rows' text changes the width.
  const ref = (element: HTMLDivElement | null) => {
    if (element && element.offsetWidth !== size) setSize(element.offsetWidth)
  }
  const left = x + 12 + size > width ? Math.max(0, x - 12 - size) : x + 12
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute z-10 min-w-32 rounded-xl border-2 border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-[0_4px_0_var(--border)]"
      style={{ left, top: Math.max(0, y) }}
    >
      <div className="mb-1 font-bold">{title}</div>
      <ul className="flex flex-col gap-0.5">
        {rows.map((row) => (
          <li key={row.label} className={cn('flex items-center gap-2', row.active === false && 'opacity-60')}>
            <Key color={row.color} kind="line" />
            <span className="font-bold tabular-nums">{row.value}</span>
            <span className="text-muted-foreground">{row.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Frame: size, states, legend, the live region and the table view

export type ChartTableData = { headers: string[]; rows: (string | number)[][] }

export type ChartFrameProps = {
  /** The chart's accessible name, e.g. "Bookings per week". */
  label: string
  /** A sentence that says what the chart shows, for screen readers (e.g. the trend). */
  description?: string
  height: number
  /**
   * Loading with no data yet shows `placeholder`, a skeleton shaped like the chart. Loading while data is shown (a
   * refetch) keeps the chart, dimmed, with an `updatingText` badge, so nothing jumps.
   */
  loading?: boolean
  /** The chart-shaped skeleton for the first load. */
  placeholder: (size: { width: number; height: number }) => ReactNode
  /** How many legend entries to stand in for while the first load runs. */
  legendPlaceholders?: number
  /** Said once by screen readers when loading starts. */
  loadingText: string
  /** The badge on a chart that is being refreshed. */
  updatingText: ReactNode
  emptyText: ReactNode
  showTableText: string
  hideTableText: string
  legend?: ReactNode
  /** Puts the legend under the plot (a donut's) instead of above it. */
  legendBelow?: boolean
  table: ChartTableData
  /** What the live region says, e.g. the point the keyboard is on. */
  announcement?: string
  className?: string
  style?: CSSProperties
  children: (size: { width: number; height: number; descriptionId: string }) => ReactNode
}

/** Measures the plot's width, shows the loading and empty states, and adds the legend, live region and table view. */
export function ChartFrame({
  label,
  description,
  height,
  loading = false,
  placeholder,
  legendPlaceholders = 0,
  loadingText,
  updatingText,
  emptyText,
  showTableText,
  hideTableText,
  legend,
  legendBelow = false,
  table,
  announcement = '',
  className,
  style,
  children,
}: ChartFrameProps) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const [showTable, setShowTable] = useState(false)
  const tableId = useId()
  const descriptionId = useId()
  const hasData = table.rows.length > 0
  const firstLoad = loading && !hasData
  const empty = !loading && !hasData
  const legendSlot = firstLoad
    ? legendPlaceholders > 0 && (
        <div aria-hidden className="flex flex-wrap gap-x-4 gap-y-1">
          {Array.from({ length: legendPlaceholders }, (_, i) => (
            <Skeleton key={i} animation="wave" className="h-3 w-16 rounded-full" />
          ))}
        </div>
      )
    : hasData && legend
  return (
    <figure aria-label={label} aria-busy={loading || undefined} className={cn('m-0 flex min-w-0 flex-col gap-3', className)} style={style}>
      {!legendBelow && legendSlot}
      <div ref={ref} className="relative w-full" style={{ height }}>
        {firstLoad ? (
          size.width > 0 && placeholder({ width: size.width, height })
        ) : empty ? (
          <Empty image="simple" description={emptyText} className="h-full justify-center" />
        ) : (
          size.width > 0 && (
            <>
              <div className={cn('relative size-full transition-opacity duration-300', loading && 'pointer-events-none opacity-50')}>
                {children({ width: size.width, height, descriptionId })}
              </div>
              {loading && (
                <span
                  aria-hidden
                  className="absolute top-0 right-0 flex items-center gap-1.5 rounded-full border-2 border-border bg-card px-2.5 py-1 text-xs font-bold text-muted-foreground"
                >
                  <Spinner size="small" />
                  {updatingText}
                </span>
              )}
            </>
          )
        )}
      </div>
      {legendBelow && legendSlot}
      {description && <VisuallyHidden id={descriptionId}>{description}</VisuallyHidden>}
      {/* Loading is said once; when the data is in, the region goes back to the point the keyboard is on. */}
      <VisuallyHidden aria-live="polite">{loading ? loadingText : announcement}</VisuallyHidden>
      {hasData && (
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="ghost"
            size="small"
            aria-expanded={showTable}
            aria-controls={tableId}
            onClick={() => setShowTable((shown) => !shown)}
          >
            {showTable ? hideTableText : showTableText}
          </Button>
          <div id={tableId} hidden={!showTable} className="w-full">
            {showTable && (
              <Table caption={label}>
                <thead>
                  <tr>
                    {table.headers.map((header, i) => (
                      <TableHeadCell key={header} numeric={i > 0}>
                        {header}
                      </TableHeadCell>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, i) => (
                        <TableCell key={i} numeric={i > 0}>
                          {cell}
                        </TableCell>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </div>
      )}
    </figure>
  )
}

/** The recessive horizontal gridlines and the y-axis tick labels of a value axis. */
export function ValueGrid({
  ticks,
  y,
  left,
  right,
  format,
}: {
  ticks: number[]
  y: (value: number) => number
  left: number
  right: number
  format: (value: number) => string
}) {
  return (
    <g aria-hidden>
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={left}
            x2={right}
            y1={y(tick)}
            y2={y(tick)}
            stroke={tick === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
            strokeWidth={1}
          />
          <text x={left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
            {format(tick)}
          </text>
        </g>
      ))}
    </g>
  )
}
