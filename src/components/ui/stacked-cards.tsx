import { Children, type ReactNode, useId } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'
import { cardVariants } from './card'
import { CaretDownIcon } from './icons'

export type StackedCardsProps = {
  /** What the stack holds, always visible on the top card, which is the button that opens it: "3 role changes". */
  summary: ReactNode
  /** The cards: each child becomes an item of the list that shows when the stack opens. */
  children: ReactNode
  /** Open (controlled). */
  expanded?: boolean
  /** Open at first (uncontrolled). */
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Shows the number of cards on the top card (default). */
  showCount?: boolean
  /** Accessible name of the count, for translation: "3 cards". */
  countLabel?: (count: number) => string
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
  countLabel = (count) => `${count} ${count === 1 ? 'card' : 'cards'}`,
  label,
  variant = 'card',
  className,
}: StackedCardsProps) {
  const [open, setOpen] = useControllableState({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange })
  const listId = useId()
  const items = Children.toArray(children)
  const count = items.length
  // Up to two edges peek out under the top card, fewer for smaller piles.
  const peeks = Math.min(2, count)

  return (
    <div className={cn('relative w-full max-w-md', className)}>
      <div
        className={cn(
          'relative transition-[margin] duration-300 motion-reduce:transition-none',
          !open && peeks > 0 && (peeks === 1 ? 'mb-2.5' : 'mb-5'),
        )}
      >
        {/* The cards behind: shrinking edges under the top card, which slide back up while the pile is open. */}
        {Array.from({ length: peeks }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={cn(
              cardVariants({ variant }),
              'pointer-events-none absolute inset-0 p-0 transition-[translate,scale,opacity] duration-300 ease-out motion-reduce:transition-none',
              index === 0 ? 'z-[2]' : 'z-[1]',
              open
                ? 'translate-y-0 scale-100 opacity-0'
                : index === 0
                  ? 'translate-y-2.5 scale-x-[0.96] opacity-100'
                  : 'translate-y-5 scale-x-[0.92] opacity-100',
            )}
          />
        ))}
        <div className={cn(cardVariants({ variant }), 'relative z-[3] p-0')}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="min-w-0 flex-1">{summary}</span>
            {showCount && (
              <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground tabular-nums">
                <span aria-hidden="true">{count}</span>
                <span className="sr-only">{countLabel(count)}</span>
              </span>
            )}
            <CaretDownIcon
              aria-hidden="true"
              className={cn(
                'size-5 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none',
                open && 'rotate-180',
              )}
            />
          </button>
        </div>
      </div>
      {/* The list grows from nothing to its height (0fr to 1fr) while the cards slide down into place. */}
      <div
        id={listId}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <ul aria-label={label} className="m-0 flex min-h-0 list-none flex-col gap-2 overflow-hidden p-0">
          {items.map((item, index) => (
            <li
              key={index}
              className={cn(
                'transition-[translate] duration-300 ease-out first:mt-2 motion-reduce:transition-none',
                open ? 'translate-y-0' : '-translate-y-4',
              )}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
