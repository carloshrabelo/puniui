/** Maths shared by the charts: linear scales, clean tick values and number formats. No DOM here. */

export type LinearScale = ((value: number) => number) & { domain: [number, number]; ticks: number[] }

/**
 * Clean tick values (steps of 1, 2, 2.5 or 5 times a power of ten) that cover `min`..`max` with about `count` ticks.
 * The first and last ticks enclose the data, so the axis can run from the first tick to the last.
 */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1]
  if (min === max) {
    if (min === 0) return [0, 1]
    const pad = Math.abs(min) / 2
    ;[min, max] = min > 0 ? [0, max + pad] : [min - pad, 0]
  }
  const raw = (max - min) / Math.max(1, count - 1)
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  // Rounded to the step's precision so 0.1 + 0.2 shows as 0.3.
  const digits = Math.max(0, -Math.floor(Math.log10(step)) + 1)
  for (let value = start; value <= end + step / 2; value += step) ticks.push(Number(value.toFixed(digits)))
  return ticks
}

/** A linear scale from the data's extent (always including 0, since bars and areas grow from 0) to pixels. */
export function linearScale(values: number[], range: [number, number], { count = 5, includeZero = true } = {}): LinearScale {
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (!values.length) [min, max] = [0, 1]
  if (includeZero) [min, max] = [Math.min(0, min), Math.max(0, max)]
  const ticks = niceTicks(min, max, count)
  const domain: [number, number] = [ticks[0], ticks[ticks.length - 1]]
  const span = domain[1] - domain[0] || 1
  const scale = ((value: number) => range[0] + ((value - domain[0]) / span) * (range[1] - range[0])) as LinearScale
  scale.domain = domain
  scale.ticks = ticks
  return scale
}

/**
 * Formats axis ticks the way the charts label them: in full under 10,000, compact above (10K, 2.5M). One style for the
 * whole axis, picked from its largest tick.
 */
export function tickFormatter(ticks: number[], locale?: string): (value: number) => string {
  const largest = Math.max(...ticks.map(Math.abs))
  const format = new Intl.NumberFormat(
    locale,
    largest >= 10_000 ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: 2 },
  )
  return (value) => format.format(value)
}

/** The default value format of tooltips, labels and tables: the number in full. */
export const defaultFormatValue = (value: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)

/** Indices of the category labels to show along an axis so that, at about `minGap` pixels each, none overlap. */
export function labelIndices(length: number, available: number, minGap = 56): number[] {
  if (length <= 0) return []
  const fit = Math.max(1, Math.floor(available / minGap))
  if (fit >= length) return Array.from({ length }, (_, i) => i)
  const step = Math.ceil((length - 1) / Math.max(1, fit - 1))
  const indices: number[] = []
  for (let i = 0; i < length; i += step) indices.push(i)
  // Always end on the last label, dropping the one before it if they would touch.
  if (indices[indices.length - 1] !== length - 1) {
    if (length - 1 - indices[indices.length - 1] < step / 2) indices.pop()
    indices.push(length - 1)
  }
  return indices
}

/** A rough text width for laying out labels before they render: about 0.6em per character at the given size. */
export const textWidth = (text: string, fontSize = 12) => Math.ceil(text.length * fontSize * 0.6)

/** Shortens a label to about `width` pixels with an ellipsis; the full text stays in the tooltip and the table. */
export function truncate(text: string, width: number, fontSize = 12) {
  if (textWidth(text, fontSize) <= width) return text
  const fit = Math.max(1, Math.floor(width / (fontSize * 0.6)) - 1)
  return `${text.slice(0, fit).trimEnd()}…`
}
