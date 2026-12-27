import { Children, type CSSProperties, type ReactNode, useId } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion'
import { cn } from '../../lib/utils'
import { cardVariants } from './card'
import { CaretDownUpIcon, CaretUpDownIcon } from './icons'

/** How long the cards take to grow to their height, and then to spread apart. */
const GROW_MS = 300
const SPREAD_MS = 200

/**
 * Opening grows the cards first and then spreads them apart; closing closes the gaps first and then shrinks them back
 * into the pile. The side inset runs across the whole movement both ways.
 */
const rowTransition = (open: boolean) => {
  const [growDelay, spreadDelay] = open ? [0, GROW_MS] : [SPREAD_MS, 0]
  return [
    `grid-template-rows ${GROW_MS}ms ease-in-out ${growDelay}ms`,
    `margin-top ${SPREAD_MS}ms ease-in-out ${spreadDelay}ms`,
    `margin-inline ${GROW_MS + SPREAD_MS}ms ease-in-out`,
  ].join(', ')
}

export type StackedCardsProps = {
  /** What the stack holds, always visible on the top card, which is the button that opens it: "3 role changes". */
  summary: ReactNode
  /**
   * The cards: each child becomes an item of the list. Closed, only the bottom edge of the first two shows under the top
   * card, so give each child a border or background and a bottom padding of at least 8px (a `Card` does).
   */
  children: ReactNode
  /** Open (controlled). */
  expanded?: boolean
  /** Open at first (uncontrolled). */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Shows the number of cards on the top card (default). */
  showCount?: boolean
  /** Accessible name of the count, for translation: "3 cards". */
  countText?: (count: number) => string
  /** Accessible name of the list of cards, e.g. "Role changes". */
  label?: string
  /** Look of the top card and of the cards peeking behind it. */
  variant?: 'card' | 'outlined'
  className?: string
}

/**
 * A pile of cards: the top card sums them up and the others peek out under it, so a group of related items takes the
 * room of one. Pressing the top card spreads the pile into a list, and pressing it again stacks it back.
 */
export function StackedCards({
  summary,
  children,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  showCount = true,
  countText = (count) => `${count} ${count === 1 ? 'card' : 'cards'}`,
  label,
  variant = 'card',
  className,
}: StackedCardsProps) {
  const [open, setOpen] = useControllableState({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange })
  const reducedMotion = usePrefersReducedMotion()
  const listId = useId()
  const items = Children.toArray(children)
  const count = items.length
  // Up to two edges peek out under the top card, fewer for smaller piles; the rest sit fully behind the last one.
  const peeks = Math.min(2, count)

  return (
    <div className={cn('isolate flex w-full max-w-md flex-col', className)}>
      <div className={cn(cardVariants({ variant }), 'relative z-[3] p-0')}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          disabled={count === 0}
          onClick={() => setOpen(!open)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
        >
          <span className="min-w-0 flex-1">{summary}</span>
          {showCount && (
            <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground tabular-nums">
              <span aria-hidden="true">{count}</span>
              <span className="sr-only">{countText(count)}</span>
            </span>
          )}
          {count > 0 && (
            // The "expand" and "collapse" chevrons cross-fade while the cards grow.
            <span aria-hidden="true" className="relative size-5 shrink-0 text-muted-foreground">
              <CaretUpDownIcon
                className={cn(
                  'absolute inset-0 size-5 transition-opacity duration-300 ease-in-out motion-reduce:transition-none',
                  open ? 'opacity-0' : 'opacity-100',
                )}
              />
              <CaretDownUpIcon
                className={cn(
                  'absolute inset-0 size-5 transition-opacity duration-300 ease-in-out motion-reduce:transition-none',
                  open ? 'opacity-100' : 'opacity-0',
                )}
              />
            </span>
          )}
        </button>
      </div>
      {/*
       * The cards themselves form the pile. Each row is a grid track that goes from a sliver to the card's height
       * (minmax(sliver, 0fr) to 1fr, which CSS can animate), and its inner box pins the card to the bottom, so the
       * sliver is the card's bottom edge. Closed, the cards are decoration: inert keeps them out of focus and the
       * accessibility tree.
       */}
      <ul id={listId} aria-label={label} aria-hidden={!open || undefined} inert={!open} className="m-0 flex list-none flex-col p-0">
        {items.map((item, index) => {
          const peeking = index < peeks
          const style: CSSProperties = {
            gridTemplateRows: `minmax(${peeking ? '8px' : '0px'}, ${open ? '1fr' : '0fr'})`,
            zIndex: 2 - index,
            transition: reducedMotion ? 'none' : rowTransition(open),
          }
          return (
            <li
              key={index}
              style={style}
              className={cn(
                'relative grid',
                open ? 'mx-0 mt-2' : cn(peeking ? '-mt-px' : 'mt-0', Math.min(index, peeks - 1) === 0 ? 'mx-2' : 'mx-4'),
              )}
            >
              <div className="flex min-h-0 flex-col justify-end overflow-hidden *:shrink-0">{item}</div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
