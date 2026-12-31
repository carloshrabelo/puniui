import { Children, type ReactNode, useCallback, useId, useState } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'
import { Popover } from './popover'

/** How many of the items fit in `space`, leaving room for the counter when some do not. */
export function countThatFits(widths: readonly number[], counter: number, gap: number, space: number) {
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(widths.length - 1, 0)
  // Half a pixel of tolerance: browsers round the widths.
  if (total <= space + 0.5) return widths.length
  let used = counter
  let count = 0
  while (count < widths.length && used + widths[count] + gap <= space + 0.5) used += widths[count++] + gap
  return count
}

export type OverflowListProps = {
  /** Tags, chips, avatars… one element each. */
  children: ReactNode
  /** Items that always show, even when they are cut. */
  min?: number
  /** Accessible name. It then becomes a list of its items. */
  label?: string
  /** Name of the counter, which opens the items that do not fit. */
  getMoreLabel?: (count: number) => string
  /** Replaces the counter and its popover, e.g. with a link to a page that has them all. */
  renderMore?: (hidden: ReactNode[]) => ReactNode
  className?: string
}

/** Keeps items on one line: the ones that do not fit go behind a "+3" that opens them. */
export function OverflowList({
  children,
  min = 1,
  label,
  getMoreLabel = (count) => `Show ${count} more`,
  renderMore,
  className,
}: OverflowListProps) {
  const items = Children.toArray(children)
  const total = items.length
  const [fits, setFits] = useState(total)
  const visible = Math.min(Math.max(fits, min), total)
  const hidden = items.slice(visible)

  // Every item stays on the page to be measured; those that do not fit leave the line and are invisible, so neither the
  // keyboard nor screen readers reach them. Attached again when the number of items changes, to watch the new ones.
  const measure = useCallback(
    (row: HTMLElement | null) => {
      if (!row || total === 0) return
      // The widest the counter has been: "+10" becoming "+9" must not make the last item come and go.
      let counter = 0
      const check = () => {
        const widths = Array.from(row.children, (child) => child.getBoundingClientRect().width)
        counter = Math.max(counter, widths.pop() ?? 0)
        setFits(countThatFits(widths, counter, parseFloat(getComputedStyle(row).columnGap) || 0, row.clientWidth))
      }
      check()
      const observer = new ResizeObserver(check)
      observer.observe(row)
      for (const child of row.children) observer.observe(child)
      return () => observer.disconnect()
    },
    [total],
  )

  const away = 'invisible absolute top-0 left-0'
  const item = label ? { role: 'listitem' } : {}
  return (
    <div
      ref={measure}
      {...(label && { role: 'list', 'aria-label': label })}
      // Clipped a little outside, for the focus rings.
      className={cn('relative flex w-full min-w-0 items-center gap-1.5 overflow-clip [overflow-clip-margin:4px]', className)}
    >
      {items.map((child, index) => (
        // The children have no keys of their own to use here, and they keep their order.
        // oxlint-disable-next-line react/no-array-index-key
        <div key={index} {...item} aria-hidden={index >= visible || undefined} className={cn('flex shrink-0', index >= visible && away)}>
          {child}
        </div>
      ))}
      <div {...item} aria-hidden={hidden.length === 0 || undefined} className={cn('flex shrink-0', hidden.length === 0 && away)}>
        {renderMore ? renderMore(hidden) : <More items={hidden} total={total} getLabel={getMoreLabel} />}
      </div>
    </div>
  )
}

function More({ items, total, getLabel }: { items: ReactNode[]; total: number; getLabel: (count: number) => string }) {
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const id = useId()
  const shown = open && items.length > 0
  // While everything fits, it holds the largest number it could show, to be measured.
  const count = items.length || total
  return (
    <>
      <button
        ref={setButton}
        type="button"
        aria-label={getLabel(count)}
        aria-haspopup="dialog"
        aria-expanded={shown}
        aria-controls={shown ? id : undefined}
        onClick={() => setOpen(!open)}
        className={cn(
          'touch-target h-7 cursor-pointer rounded-xl bg-neutral px-2 text-[13px] font-bold text-neutral-foreground tabular-nums hover:brightness-95',
          focusRing,
        )}
      >
        +{count}
      </button>
      <Popover id={id} open={shown} onClose={() => setOpen(false)} anchorEl={button} label={getLabel(count)} className="max-w-72 p-3">
        <div className="flex flex-wrap gap-1.5">{items}</div>
      </Popover>
    </>
  )
}
