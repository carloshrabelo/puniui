import {
  Children,
  isValidElement,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react'
import { cn } from '../../lib/utils'

export type SplitterPanelProps = {
  /** Starting size, in percent of the splitter. Panels without one share what is left. */
  defaultSize?: number
  /** Smallest and largest size, in percent. */
  min?: number
  max?: number
  /** Enter on the divider before it, or a double click, folds the panel to 0 and back. */
  collapsible?: boolean
  /** Names the panel for the divider that resizes it, e.g. "Filters". */
  label?: string
  children?: ReactNode
  className?: string
}

/** A panel of a Splitter. */
export function SplitterPanel(_: SplitterPanelProps): ReactNode {
  // Rendered by Splitter, which reads the props.
  return null
}

export type SplitterProps = {
  /** `horizontal`: panels side by side (default). `vertical`: one above the other. */
  orientation?: 'horizontal' | 'vertical'
  /** SplitterPanels. */
  children: ReactNode
  /** Called with every panel's size (percent) after a change. */
  onResize?: (sizes: number[]) => void
  /** How much an arrow key moves the divider, in percent. */
  keyboardStep?: number
  /** Accessible name of each divider, for translation. */
  getSeparatorLabel?: (before: string | undefined, index: number) => string
  className?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function startSizes(panels: SplitterPanelProps[]) {
  const given = panels.reduce((sum, panel) => sum + (panel.defaultSize ?? 0), 0)
  const free = panels.filter((panel) => panel.defaultSize === undefined).length
  return panels.map((panel) => panel.defaultSize ?? Math.max(0, 100 - given) / Math.max(1, free))
}

/**
 * Panels with dividers you can drag to resize them. A divider is a focusable `separator` (the APG window splitter):
 * ←/→ (↑/↓ when vertical) move it, Home and End go to the limits, Enter folds a collapsible panel.
 */
export function Splitter({
  orientation = 'horizontal',
  children,
  onResize,
  keyboardStep = 5,
  getSeparatorLabel = (before, index) => (before ? `Resize ${before}` : `Resize panel ${index + 1}`),
  className,
}: SplitterProps) {
  const panels = Children.toArray(children).filter(isValidElement) as ReactElement<SplitterPanelProps>[]
  const props = panels.map((panel) => panel.props)
  const [sizes, setSizes] = useState(() => startSizes(props))
  const restore = useRef<Record<number, number>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const horizontal = orientation === 'horizontal'

  // Moves divider `index` so the panel before it gets `size`; the panel after it gives or takes the difference.
  const move = (index: number, size: number) => {
    setSizes((current) => {
      const pair = current[index] + current[index + 1]
      const before = props[index]
      const after = props[index + 1]
      const low = Math.max(before.min ?? 0, pair - (after.max ?? 100))
      const high = Math.min(before.max ?? 100, pair - (after.min ?? 0))
      const next = [...current]
      next[index] = clamp(size, low, high)
      next[index + 1] = pair - next[index]
      onResize?.(next)
      return next
    })
  }
  const limits = (index: number) => {
    const pair = sizes[index] + sizes[index + 1]
    return {
      low: Math.max(props[index].min ?? 0, pair - (props[index + 1].max ?? 100)),
      high: Math.min(props[index].max ?? 100, pair - (props[index + 1].min ?? 0)),
    }
  }
  const toggle = (index: number) => {
    if (!props[index].collapsible) return
    if (sizes[index] > 0) {
      restore.current[index] = sizes[index]
      setSizes((current) => {
        const next = [...current]
        next[index + 1] += next[index]
        next[index] = 0
        onResize?.(next)
        return next
      })
    } else move(index, restore.current[index] ?? startSizes(props)[index])
  }

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLDivElement>) => {
    const { low, high } = limits(index)
    const back = horizontal ? 'ArrowLeft' : 'ArrowUp'
    const forward = horizontal ? 'ArrowRight' : 'ArrowDown'
    if (event.key === back) move(index, sizes[index] - keyboardStep)
    else if (event.key === forward) move(index, sizes[index] + keyboardStep)
    else if (event.key === 'Home') move(index, low)
    else if (event.key === 'End') move(index, high)
    else if (event.key === 'Enter') toggle(index)
    else return
    event.preventDefault()
  }

  const onPointerDown = (index: number) => (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    const root = rootRef.current
    if (!root) return
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    handle.focus()
    const box = root.getBoundingClientRect()
    const total = horizontal ? box.width : box.height
    const startAt = horizontal ? event.clientX : event.clientY
    const startSize = sizes[index]
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      const delta = ((horizontal ? moveEvent.clientX : moveEvent.clientY) - startAt) / total
      move(index, startSize + delta * 100)
    }
    const onUp = () => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      handle.removeEventListener('pointercancel', onUp)
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
    handle.addEventListener('pointercancel', onUp)
  }

  return (
    <div ref={rootRef} className={cn('flex min-h-0 min-w-0 overflow-hidden', horizontal ? 'flex-row' : 'flex-col', className)}>
      {panels.map((panel, index) => {
        const { children: content, className: panelClassName, label } = panel.props
        const panelId = `${id}-panel-${index}`
        const { low, high } = index < panels.length - 1 ? limits(index) : { low: 0, high: 100 }
        return [
          <div
            key={`panel-${index}`}
            id={panelId}
            // Sizes are flex-grow weights that add up to 100, so the dividers' own width is left out.
            style={{ flex: `${sizes[index]} 1 0px` }}
            className={cn('min-h-0 min-w-0 overflow-auto', sizes[index] === 0 && 'invisible', panelClassName)}
          >
            {content}
          </div>,
          index < panels.length - 1 && (
            <div
              key={`separator-${index}`}
              role="separator"
              // A separator with aria-valuenow is a focusable widget (WAI-ARIA window splitter); the rule treats every separator as static.
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              aria-orientation={horizontal ? 'vertical' : 'horizontal'}
              aria-controls={panelId}
              aria-label={getSeparatorLabel(label, index)}
              aria-valuenow={Math.round(sizes[index])}
              aria-valuemin={Math.round(low)}
              aria-valuemax={Math.round(high)}
              onKeyDown={onKeyDown(index)}
              onPointerDown={onPointerDown(index)}
              onDoubleClick={() => toggle(index)}
              className={cn(
                'group/separator relative flex shrink-0 touch-none items-center justify-center outline-none select-none',
                horizontal ? 'w-3 cursor-col-resize flex-col' : 'h-3 cursor-row-resize flex-row',
              )}
            >
              {/* The line, and a grip that turns primary on hover, drag and focus. */}
              <span aria-hidden="true" className={cn('absolute bg-border', horizontal ? 'inset-y-0 w-0.5' : 'inset-x-0 h-0.5')} />
              <span
                aria-hidden="true"
                className={cn(
                  'relative rounded-full border-2 border-border bg-card transition-colors group-hover/separator:border-primary group-focus-visible/separator:border-primary group-focus-visible/separator:bg-primary group-active/separator:border-primary motion-reduce:transition-none',
                  horizontal ? 'h-8 w-2.5' : 'h-2.5 w-8',
                )}
              />
            </div>
          ),
        ]
      })}
    </div>
  )
}
