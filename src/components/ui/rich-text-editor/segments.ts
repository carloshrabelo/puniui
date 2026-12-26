import type { Decoration, DecorateContext, RichTextPlugin } from './types'

/** A run of the text with the same look: plain or marked text, or one atomic piece (a chip). */
export type Segment = {
  start: number
  end: number
  text: string
  /** The classes of every mark over the run, in plugin order. */
  className: string
  /** Covered by a marker decoration (syntax characters such as `*`): RichTextView leaves it out. */
  marker: boolean
  /** The atomic decoration shown in place of the run. */
  chip?: Decoration
}

/** All the plugins' decorations of the text. */
export const decorate = (plugins: readonly RichTextPlugin[], text: string, context: DecorateContext): Decoration[] =>
  plugins.flatMap((plugin) => plugin.decorate?.(text, context) ?? [])

/**
 * The text cut into runs by the decorations. Atomic pieces are kept in order of start (the longest first) and those
 * that overlap an earlier one are dropped; the other decorations are marks, whose classes add up.
 */
export function segments(text: string, decorations: readonly Decoration[]): Segment[] {
  const valid = decorations.filter((d) => d.start >= 0 && d.end <= text.length && d.start < d.end)
  const chips: Decoration[] = []
  for (const chip of valid.filter((d) => d.atomic).sort((a, b) => a.start - b.start || b.end - a.end))
    if (!chips.length || chip.start >= chips[chips.length - 1].end) chips.push(chip)
  const marks = valid.filter((d) => !d.atomic && (d.className || d.marker))

  const cuts = new Set([0, text.length])
  for (const d of [...chips, ...marks]) {
    cuts.add(d.start)
    cuts.add(d.end)
  }
  const points = [...cuts].sort((a, b) => a - b)
  const over = (start: number, end: number) => marks.filter((mark) => mark.start <= start && mark.end >= end)
  const classesAt = (start: number, end: number) =>
    over(start, end)
      .map((mark) => mark.className)
      .filter(Boolean)
      .join(' ')
  const markerAt = (start: number, end: number) => over(start, end).some((mark) => mark.marker)

  const out: Segment[] = []
  let chipIndex = 0
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i]
    const end = points[i + 1]
    while (chipIndex < chips.length && chips[chipIndex].end <= start) chipIndex++
    const chip = chips[chipIndex]
    if (chip && chip.start <= start && chip.end >= end) {
      // The whole chip becomes one run, whatever cuts the marks make inside it.
      if (chip.start === start)
        out.push({ start, end: chip.end, text: text.slice(start, chip.end), className: classesAt(start, chip.end), marker: false, chip })
      continue
    }
    const className = classesAt(start, end)
    const marker = markerAt(start, end)
    const last = out[out.length - 1]
    if (last && !last.chip && last.className === className && last.marker === marker) {
      last.end = end
      last.text += text.slice(start, end)
    } else out.push({ start, end, text: text.slice(start, end), className, marker })
  }
  return out
}
