import { cn } from '../../lib/utils'
import { defaultRenderLink, type NavItem, type RenderNavLink } from './nav-link'

export type BottomNavigationProps = {
  /** Accessible name of the navigation. */
  label: string
  items: readonly NavItem[]
  renderLink?: RenderNavLink
  /** Fixed to the bottom of the screen (default). Turn it off to place it yourself. */
  fixed?: boolean
  className?: string
}

/** Bottom navigation bar for phones: icon over label, the current page in primary. */
export function BottomNavigation({ label, items, renderLink = defaultRenderLink, fixed = true, className }: BottomNavigationProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        'z-10 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur',
        fixed && 'fixed inset-x-0 bottom-0',
        className,
      )}
    >
      <ul className="m-0 mx-auto flex h-16 max-w-3xl list-none p-0">
        {items.map(({ href, label: itemLabel, icon: Icon, active, className: itemClassName }) => (
          <li key={href} className="flex-1">
            {renderLink({
              href,
              'aria-current': active ? 'page' : undefined,
              className: cn(
                'flex h-full flex-col items-center justify-center gap-0.5 text-xs font-bold no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                active ? 'text-primary-ink' : 'text-muted-foreground hover:text-foreground',
                itemClassName,
              ),
              children: (
                <>
                  <span className="flex h-8 w-12 items-center justify-center">{Icon && <Icon className="size-6" />}</span>
                  {itemLabel}
                </>
              ),
            })}
          </li>
        ))}
      </ul>
    </nav>
  )
}
