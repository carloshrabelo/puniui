import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/utils'
import { defaultRenderLink, type RenderNavLink } from './nav-link'

type PageItem = number | 'start-ellipsis' | 'end-ellipsis'

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

/** The pages to show, as in MUI: the first and last `boundaryCount`, the current one with `siblingCount` each side, and "…" between. */
export function paginationItems(count: number, page: number, siblingCount = 1, boundaryCount = 1): PageItem[] {
  const startPages = range(1, Math.min(boundaryCount, count))
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count)
  const siblingsStart = Math.max(Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1), boundaryCount + 2)
  const siblingsEnd = Math.min(Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2), count - boundaryCount - 1)
  return [
    ...startPages,
    ...(siblingsStart > boundaryCount + 2
      ? ['start-ellipsis' as const]
      : boundaryCount + 1 < count - boundaryCount
        ? [boundaryCount + 1]
        : []),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1
      ? ['end-ellipsis' as const]
      : count - boundaryCount > boundaryCount
        ? [count - boundaryCount]
        : []),
    ...endPages,
  ]
}

export type PaginationProps = {
  /** Number of pages. */
  count: number
  /** Current page, from 1. */
  page: number
  onChange?: (page: number) => void
  /** Pages shown on each side of the current one. */
  siblingCount?: number
  /** Pages always shown at the start and the end. */
  boundaryCount?: number
  showFirstButton?: boolean
  showLastButton?: boolean
  size?: 'small' | 'medium' | 'large'
  /** Links instead of buttons: the address of each page (e.g. `?page=3`), rendered with `renderLink`. */
  getHref?: (page: number) => string
  renderLink?: RenderNavLink
  /** Accessible name of the navigation. */
  label?: string
  /** Accessible name of each control. */
  getItemLabel?: (type: 'page' | 'first' | 'previous' | 'next' | 'last', page: number, selected: boolean) => string
  disabled?: boolean
  className?: string
}

const defaultItemLabel: NonNullable<PaginationProps['getItemLabel']> = (type, page, selected) =>
  type === 'page' ? `${selected ? '' : 'Go to '}page ${page}` : `Go to ${type} page`

const sizes = { small: 'touch-target size-8 text-xs', medium: 'size-10 text-sm', large: 'size-12 text-base' }

const arrow = (d: string) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d={d} />
  </svg>
)
const icons = {
  first: arrow('M12 5l-7 7 7 7M19 5l-7 7 7 7'),
  previous: arrow('M15 5l-7 7 7 7'),
  next: arrow('M9 5l7 7-7 7'),
  last: arrow('M12 5l7 7-7 7M5 5l7 7-7 7'),
}

/** Page numbers with previous and next, the current page in primary. Long ranges collapse into "…". */
export function Pagination({
  count,
  page,
  onChange,
  siblingCount = 1,
  boundaryCount = 1,
  showFirstButton = false,
  showLastButton = false,
  size = 'medium',
  getHref,
  renderLink = defaultRenderLink,
  label = 'Pagination',
  getItemLabel = defaultItemLabel,
  disabled = false,
  className,
}: PaginationProps) {
  // At the first or last page, the previous or next button that had the focus is disabled (or, with links, replaced),
  // which would drop the focus: it goes to the current page instead.
  const navRef = useRef<HTMLElement>(null)
  const edgeFocused = useRef(false)
  useLayoutEffect(() => {
    if (!edgeFocused.current) return
    const focused = document.activeElement
    if (focused && focused !== document.body && !focused.matches(':disabled')) return
    navRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
  }, [page, count])

  const control = (
    key: string,
    target: number,
    content: ReactNode,
    ariaLabel: string,
    options: { selected?: boolean; inactive?: boolean; edge?: boolean } = {},
  ) => {
    const { selected = false, inactive = false, edge } = options
    const classes = cn(
      'inline-flex shrink-0 items-center justify-center rounded-xl border-2 font-bold tabular-nums no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      sizes[size],
      selected
        ? 'border-primary-shadow bg-primary text-primary-foreground'
        : 'border-transparent text-foreground hover:border-border hover:bg-card',
      inactive && 'pointer-events-none opacity-40',
    )
    const off = inactive || disabled
    if (getHref && !off)
      return (
        <li key={key} data-edge={edge}>
          {renderLink({
            href: getHref(target),
            className: cn(classes, 'cursor-pointer'),
            'aria-current': selected ? 'page' : undefined,
            children: content,
            ...{ 'aria-label': ariaLabel },
          })}
        </li>
      )
    return (
      <li key={key} data-edge={edge}>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-current={selected ? 'page' : undefined}
          disabled={off}
          onClick={() => !selected && onChange?.(target)}
          className={cn(classes, 'cursor-pointer disabled:cursor-default', disabled && 'opacity-40')}
        >
          {content}
        </button>
      </li>
    )
  }

  return (
    <nav
      ref={navRef}
      aria-label={label}
      onFocus={(event) => {
        edgeFocused.current = event.target.closest('[data-edge]') !== null
      }}
      onBlur={() => {
        edgeFocused.current = false
      }}
      className={className}
    >
      <ul className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
        {showFirstButton && control('first', 1, icons.first, getItemLabel('first', 1, false), { inactive: page <= 1, edge: true })}
        {control('previous', page - 1, icons.previous, getItemLabel('previous', page - 1, false), { inactive: page <= 1, edge: true })}
        {paginationItems(count, page, siblingCount, boundaryCount).map((item) =>
          typeof item === 'number' ? (
            control(String(item), item, item, getItemLabel('page', item, item === page), { selected: item === page })
          ) : (
            <li
              key={item}
              aria-hidden="true"
              className={cn('inline-flex items-center justify-center font-bold text-muted-foreground', sizes[size])}
            >
              …
            </li>
          ),
        )}
        {control('next', page + 1, icons.next, getItemLabel('next', page + 1, false), { inactive: page >= count, edge: true })}
        {showLastButton && control('last', count, icons.last, getItemLabel('last', count, false), { inactive: page >= count, edge: true })}
      </ul>
    </nav>
  )
}
