import { type CSSProperties, type HTMLAttributes, useCallback, useState } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'
import { CopyButton } from './copy-button'
import { useLabelTooltip } from './tooltip'

export type EllipsisProps = {
  /** The whole text. */
  children: string
  /** Lines that show before the cut. Only with `position="end"`. */
  lines?: number
  /** Where the text is cut. `middle` keeps its end, for ids and file names, on one line. */
  position?: 'end' | 'middle'
  /** Characters kept after a cut in the middle. */
  tail?: number
  /** Adds a button that copies the whole text. */
  copyable?: boolean
  /** Name and tooltip of that button. */
  copyLabel?: string
  /**
   * A cut text can get the keyboard focus, which shows its tooltip. Turn it off inside a link or a button, which get
   * the focus themselves.
   */
  focusable?: boolean
  className?: string
}

/** Text cut with "…" when it does not fit. Only then, a tooltip shows it whole. */
export function Ellipsis({
  children: text,
  lines = 1,
  position = 'end',
  tail = 6,
  copyable = false,
  copyLabel = 'Copy',
  focusable = true,
  className,
}: EllipsisProps) {
  const [cut, setCut] = useState(false)
  const middle = position === 'middle'
  // Measured again when the text changes too: a new text in the same box does not resize it.
  const measure = useCallback(
    (element: HTMLElement | null) => {
      if (!element || !text) return
      let gone = false
      const check = () => {
        if (!gone)
          setCut(lines > 1 && !middle ? element.scrollHeight > element.clientHeight + 1 : element.scrollWidth > element.clientWidth)
      }
      check()
      const observer = new ResizeObserver(check)
      observer.observe(element)
      // The theme's font may arrive after the first measure.
      void document.fonts?.ready.then(check)
      return () => {
        gone = true
        observer.disconnect()
      }
    },
    [text, lines, middle],
  )
  const { props, tooltip } = useLabelTooltip<HTMLAttributes<HTMLSpanElement> & { disabled?: boolean }>(cut ? text : undefined, {
    tabIndex: cut && focusable ? 0 : undefined,
  })

  // By character, so an emoji is never split in two.
  const characters = Array.from(text)
  const split = Math.max(characters.length - tail, 0)

  return (
    <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1 align-bottom', className)}>
      <span {...props} className={cn('min-w-0 rounded-sm', middle && 'flex', focusRing)}>
        {middle ? (
          <>
            <span ref={measure} className="truncate whitespace-pre">
              {characters.slice(0, split).join('')}
            </span>
            <span className="shrink-0 whitespace-pre">{characters.slice(split).join('')}</span>
          </>
        ) : (
          <span
            ref={measure}
            className={lines > 1 ? 'line-clamp-(--lines) wrap-anywhere' : 'block truncate'}
            style={lines > 1 ? ({ '--lines': lines } as CSSProperties) : undefined}
          >
            {text}
          </span>
        )}
      </span>
      {tooltip}
      {copyable && <CopyButton text={text} label={copyLabel} size="small" className="-my-1.5 shrink-0" />}
    </span>
  )
}
