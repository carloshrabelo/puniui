import { cn } from '../../../lib/utils'
import { CHIP_CLASS } from './dom'
import { decorate, segments } from './segments'
import type { RichTextPlugin } from './types'

export type RichTextViewProps = {
  /** The stored value, as the editor sends it. */
  value: string
  /** The same plugins as the editor's: they parse the value and decorate it. */
  plugins?: readonly RichTextPlugin[]
  /** Shows the syntax characters (the asterisks of `*bold*`), as the editor does. */
  showMarkers?: boolean
  className?: string
}

const dataAttribute = (key: string) => `data-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`

/** The value shown the way the editor shows it, without editing: formatted text, chips for mentions. */
export function RichTextView({ value, plugins = [], showMarkers = false, className }: RichTextViewProps) {
  const text = plugins.reduceRight((current, plugin) => (plugin.parse ? plugin.parse(current) : current), value)
  return (
    <div className={cn('break-words whitespace-pre-wrap', className)}>
      {segments(text, decorate(plugins, text, { caret: null })).map((segment) => {
        if (segment.chip)
          return (
            <span
              key={segment.start}
              className={cn(CHIP_CLASS, segment.chip.className, segment.className)}
              title={segment.chip.title}
              {...Object.fromEntries(Object.entries(segment.chip.data ?? {}).map(([key, data]) => [dataAttribute(key), data]))}
            >
              {segment.chip.display ?? segment.text}
            </span>
          )
        if (segment.marker && !showMarkers) return null
        return segment.className ? (
          <span key={segment.start} className={segment.className}>
            {segment.text}
          </span>
        ) : (
          <span key={segment.start}>{segment.text}</span>
        )
      })}
    </div>
  )
}
