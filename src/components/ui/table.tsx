import { type HTMLAttributes, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes, useCallback, useId, useState } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'

export type TableProps = HTMLAttributes<HTMLTableElement> & {
  /** Less padding in the cells. */
  size?: 'small' | 'medium'
  /** The header stays at the top while the container scrolls (give the container a height). */
  stickyHeader?: boolean
  /** A light stripe on every other row. */
  striped?: boolean
  /** Title of the table for screen readers, or shown above it with `showCaption`. */
  caption?: ReactNode
  showCaption?: boolean
  /** Classes of the frame around the table, which scrolls sideways on narrow screens. */
  containerClassName?: string
}

/**
 * A data table in a card frame that scrolls sideways when it does not fit. Write the rows with the native elements
 * (`thead`, `tbody`, `tr`) and TableCell / TableHeadCell.
 */
export function Table({
  size = 'medium',
  stickyHeader,
  striped,
  caption,
  showCaption,
  containerClassName,
  className,
  children,
  ...props
}: TableProps) {
  const captionId = useId()
  // When the table does not fit and its frame scrolls, the frame becomes a named, focusable region, so keyboard users can
  // scroll it too. A table that fits adds no tab stop.
  const [scrolls, setScrolls] = useState(false)
  const frameRef = useCallback((frame: HTMLDivElement | null) => {
    if (!frame) return
    const check = () => setScrolls(frame.scrollWidth > frame.clientWidth || frame.scrollHeight > frame.clientHeight)
    const observer = new ResizeObserver(check)
    observer.observe(frame)
    if (frame.firstElementChild) observer.observe(frame.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={frameRef}
      role={scrolls ? 'region' : undefined}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must be focusable (axe: scrollable-region-focusable)
      tabIndex={scrolls ? 0 : undefined}
      aria-labelledby={scrolls && caption !== undefined ? captionId : undefined}
      className={cn(
        'overflow-auto rounded-2xl border-2 border-b-4 border-border bg-card text-card-foreground',
        focusRing,
        containerClassName,
      )}
    >
      <table
        data-size={size}
        data-sticky={stickyHeader || undefined}
        data-striped={striped || undefined}
        className={cn(
          'group/table w-full border-collapse text-left text-sm',
          '[&_tbody_tr]:border-t-2 [&_tbody_tr]:border-border [&_tbody_tr:hover]:bg-accent/60',
          'data-striped:[&_tbody_tr:nth-child(even)]:bg-muted',
          className,
        )}
        {...props}
      >
        {caption !== undefined && (
          <caption id={captionId} className={cn('px-4 py-3 text-left font-display text-lg font-bold', !showCaption && 'sr-only')}>
            {caption}
          </caption>
        )}
        {children}
      </table>
    </div>
  )
}

const cellPadding = 'px-4 py-3 group-data-[size=small]/table:px-3 group-data-[size=small]/table:py-1.5'

export type TableCellProps = TdHTMLAttributes<HTMLTableCellElement> & {
  align?: 'left' | 'center' | 'right'
  /** Numbers: right-aligned, with digits of the same width. */
  numeric?: boolean
}

export function TableCell({ align, numeric, className, ...props }: TableCellProps) {
  return (
    <td
      className={cn(
        cellPadding,
        'align-middle',
        (numeric || align === 'right') && 'text-right',
        numeric && 'tabular-nums',
        align === 'center' && 'text-center',
        className,
      )}
      {...props}
    />
  )
}

export type TableHeadCellProps = ThHTMLAttributes<HTMLTableCellElement> & {
  align?: 'left' | 'center' | 'right'
  numeric?: boolean
  /** Makes the header a button that sorts by this column; shows the current direction. */
  sortDirection?: 'ascending' | 'descending' | 'none'
  onSort?: () => void
}

/** A column (or row, with `scope="row"`) header. With `onSort`, a button that sorts the column. */
export function TableHeadCell({ align, numeric, sortDirection, onSort, scope = 'col', className, children, ...props }: TableHeadCellProps) {
  const right = numeric || align === 'right'
  return (
    <th
      scope={scope}
      aria-sort={onSort ? (sortDirection ?? 'none') : undefined}
      className={cn(
        cellPadding,
        'bg-card text-xs font-extrabold tracking-wider whitespace-nowrap text-muted-foreground uppercase',
        scope === 'col' &&
          'border-b-2 border-border group-data-sticky/table:sticky group-data-sticky/table:top-0 group-data-sticky/table:z-10',
        scope === 'row' && 'text-sm font-bold tracking-normal text-foreground normal-case',
        right && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'inline-flex cursor-pointer items-center gap-1 rounded-md uppercase hover:text-foreground',
            right && 'flex-row-reverse',
            sortDirection && sortDirection !== 'none' && 'text-primary-ink',
            focusRing,
          )}
        >
          {children}
          <SortArrow direction={sortDirection ?? 'none'} />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function SortArrow({ direction }: { direction: 'ascending' | 'descending' | 'none' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-3.5 transition', direction === 'none' && 'opacity-30', direction === 'descending' && 'rotate-180')}
    >
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  )
}
