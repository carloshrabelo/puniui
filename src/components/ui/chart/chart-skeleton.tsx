import { type ReactNode, useId } from 'react'

/**
 * Placeholders that have the shape of the chart that is loading: the same size, the axes and grid where they will be,
 * and grey marks in place of the data. A light band sweeps across the marks (the Skeleton `wave`); it stops with reduced
 * motion. Everything here is hidden from screen readers: the chart announces `loadingText` instead.
 */
function Placeholder({ width, height, marks, chrome }: { width: number; height: number; marks: ReactNode; chrome?: ReactNode }) {
  const id = useId()
  return (
    <svg width={width} height={height} aria-hidden className="block">
      <defs>
        <linearGradient id={`${id}-band`} x1={0} x2={1} y1={0} y2={0}>
          <stop offset={0} stopColor="white" stopOpacity={0} />
          <stop offset={0.5} stopColor="white" stopOpacity={1} />
          <stop offset={1} stopColor="white" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-marks`}>{marks}</mask>
      </defs>
      {chrome}
      <g mask={`url(#${id}-marks)`}>
        <rect width={width} height={height} fill="var(--neutral)" />
        <rect
          width={width * 0.4}
          height={height}
          fill={`url(#${id}-band)`}
          className="animate-progress-indeterminate opacity-60 motion-reduce:hidden dark:opacity-10"
          style={{ transformBox: 'fill-box' }}
        />
      </g>
    </svg>
  )
}

/** Grid lines and short bars where the tick labels go, in the neutral colour. */
function Chrome({
  width,
  height,
  left,
  bottom,
  rows = 4,
  xLabels = 6,
}: {
  width: number
  height: number
  left: number
  bottom: number
  rows?: number
  xLabels?: number
}) {
  const top = 12
  return (
    <g fill="var(--neutral)" stroke="var(--neutral)">
      {Array.from({ length: rows + 1 }, (_, i) => {
        const y = top + ((bottom - top) / rows) * i
        return (
          <g key={i}>
            <line x1={left} x2={width - 12} y1={y} y2={y} strokeWidth={1} opacity={i === rows ? 1 : 0.6} />
            <rect x={left - 34} y={y - 4} width={24} height={8} rx={4} stroke="none" />
          </g>
        )
      })}
      {Array.from({ length: xLabels }, (_, i) => (
        <rect
          key={i}
          x={left + ((width - 12 - left) / Math.max(1, xLabels - 1)) * i - 12}
          y={height - 14}
          width={24}
          height={8}
          rx={4}
          stroke="none"
        />
      ))}
    </g>
  )
}

/** A line chart's placeholder: the grid, and a soft curve (with a wash under it for an area chart). */
export function LinePlaceholder({ width, height, area = false }: { width: number; height: number; area?: boolean }) {
  const left = 48
  const bottom = height - 26
  const right = width - 12
  const span = bottom - 12
  // A gentle rise with two waves, the same on every render.
  const points = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24
    return [left + t * (right - left), bottom - span * (0.3 + 0.35 * t + 0.12 * Math.sin(t * Math.PI * 3))] as const
  })
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <Placeholder
      width={width}
      height={height}
      chrome={<Chrome width={width} height={height} left={left} bottom={bottom} />}
      marks={
        <>
          {area && <path d={`${line} L${right} ${bottom} L${left} ${bottom} Z`} fill="white" opacity={0.35} />}
          <path d={line} fill="none" stroke="white" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </>
      }
    />
  )
}

const heights = [0.45, 0.7, 0.55, 0.85, 0.62, 0.38, 0.74, 0.5]

/** A bar chart's placeholder: the baseline, the grid and bars of varied lengths, upright or across. */
export function BarPlaceholder({
  width,
  height,
  count = 6,
  horizontal = false,
}: {
  width: number
  height: number
  count?: number
  horizontal?: boolean
}) {
  const bars = Math.max(1, Math.min(12, count))
  if (horizontal) {
    const left = Math.min(width * 0.35, 120)
    const band = (height - 28) / bars
    return (
      <Placeholder
        width={width}
        height={height}
        chrome={
          <g fill="var(--neutral)" stroke="var(--neutral)">
            <line x1={left} x2={left} y1={4} y2={height - 24} strokeWidth={1} />
            {Array.from({ length: bars }, (_, i) => (
              <rect key={i} x={left - 8 - 64} y={4 + band * i + band / 2 - 4} width={64} height={8} rx={4} stroke="none" />
            ))}
          </g>
        }
        marks={Array.from({ length: bars }, (_, i) => {
          const thickness = Math.min(24, band * 0.6)
          return (
            <rect
              key={i}
              x={left}
              y={4 + band * i + (band - thickness) / 2}
              width={(width - 12 - left) * heights[i % heights.length]}
              height={thickness}
              rx={4}
              fill="white"
            />
          )
        })}
      />
    )
  }
  const left = 48
  const bottom = height - 26
  const band = (width - 12 - left) / bars
  return (
    <Placeholder
      width={width}
      height={height}
      chrome={
        <Chrome width={width} height={height} left={left} bottom={bottom} xLabels={Math.min(bars, Math.floor((width - left) / 56))} />
      }
      marks={Array.from({ length: bars }, (_, i) => {
        const thickness = Math.min(24, band * 0.6)
        const h = (bottom - 12) * heights[i % heights.length]
        return <rect key={i} x={left + band * i + (band - thickness) / 2} y={bottom - h} width={thickness} height={h} rx={4} fill="white" />
      })}
    />
  )
}

/** A donut's placeholder: a ring cut in four parts, and two lines where the total goes. */
export function DonutPlaceholder({ width, size }: { width: number; size: number }) {
  const cx = width / 2
  const cy = size / 2
  const outer = size / 2
  const inner = outer * 0.62
  const point = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
  const shares = [0.38, 0.27, 0.2, 0.15]
  const gap = 2 / ((outer + inner) / 2)
  let angle = -Math.PI / 2
  return (
    <Placeholder
      width={width}
      height={size}
      marks={
        <>
          {shares.map((share, i) => {
            const start = angle + gap / 2
            const end = angle + share * Math.PI * 2 - gap / 2
            angle += share * Math.PI * 2
            const large = end - start > Math.PI ? 1 : 0
            return (
              <path
                key={i}
                d={`M${point(outer, start)} A${outer} ${outer} 0 ${large} 1 ${point(outer, end)} L${point(inner, end)} A${inner} ${inner} 0 ${large} 0 ${point(inner, start)} Z`}
                fill="white"
                opacity={1 - i * 0.15}
              />
            )
          })}
          <rect x={cx - 28} y={cy - 14} width={56} height={16} rx={8} fill="white" />
          <rect x={cx - 20} y={cy + 8} width={40} height={8} rx={4} fill="white" />
        </>
      }
    />
  )
}
