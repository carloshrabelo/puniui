import { type ReactNode, useState } from 'react'
import { cn } from '../../lib/utils'
import { linkVariants } from './link'
import { defaultRenderLink, type RenderNavLink } from './nav-link'

export type BreadcrumbItem = {
  label: string
  /** Leave it out for the current page (the last item). */
  href?: string
  icon?: ReactNode
}

export type BreadcrumbsProps = {
  /** From the top level down to the current page, which is the last item. */
  items: readonly BreadcrumbItem[]
  /** Accessible name of the navigation. */
  label?: string
  /** Between items. A chevron by default. */
  separator?: ReactNode
  /** With more items than this, the middle ones collapse into a "…" button. */
  maxItems?: number
  itemsBeforeCollapse?: number
  itemsAfterCollapse?: number
  /** Accessible name of the "…" button. */
  expandLabel?: string
  renderLink?: RenderNavLink
  className?: string
}

const Chevron = () => (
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
    <path d="M9 5l7 7-7 7" />
  </svg>
)

/** Where the page sits in the hierarchy, as a trail of links. The last item is the current page. */
export function Breadcrumbs({
  items,
  label = 'Breadcrumb',
  separator = <Chevron />,
  maxItems = 8,
  itemsBeforeCollapse = 1,
  itemsAfterCollapse = 1,
  expandLabel = 'Show the whole path',
  renderLink = defaultRenderLink,
  className,
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false)
  const collapse = !expanded && items.length > maxItems && itemsBeforeCollapse + itemsAfterCollapse < items.length
  const shown: (BreadcrumbItem | 'more')[] = collapse
    ? [...items.slice(0, itemsBeforeCollapse), 'more', ...items.slice(items.length - itemsAfterCollapse)]
    : [...items]

  return (
    <nav aria-label={label} className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-sm">
        {shown.map((item, index) => {
          const last = index === shown.length - 1
          return (
            <li key={item === 'more' ? 'more' : `${item.label}-${index}`} className="flex items-center gap-1.5">
              {item === 'more' ? (
                <button
                  type="button"
                  aria-label={expandLabel}
                  onClick={() => setExpanded(true)}
                  className="inline-flex h-6 cursor-pointer items-center rounded-lg bg-muted px-2 font-bold text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  …
                </button>
              ) : last || item.href === undefined ? (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cn('inline-flex items-center gap-1.5', last ? 'font-bold text-foreground' : 'text-muted-foreground')}
                >
                  {item.icon}
                  {item.label}
                </span>
              ) : (
                renderLink({
                  href: item.href,
                  'aria-current': undefined,
                  className: cn(linkVariants({ color: 'muted', underline: 'hover' }), 'inline-flex items-center gap-1.5 font-semibold'),
                  children: (
                    <>
                      {item.icon}
                      {item.label}
                    </>
                  ),
                })
              )}
              {!last && (
                <span aria-hidden="true" className="inline-flex text-muted-foreground/60">
                  {separator}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
