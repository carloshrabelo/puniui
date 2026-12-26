import { useLayoutEffect, useRef } from 'react'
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

/** Length of the change of page: the highlight slides for about half of it, then fades. */
const CHANGE_MS = 650

/**
 * Bottom navigation bar for phones: icon over label, the current page in primary. When the page changes, a highlight
 * slides from the previous item to the new one, like the Toggle Button's, then fades and leaves the coloured icon.
 */
export function BottomNavigation({ label, items, renderLink = defaultRenderLink, fixed = true, className }: BottomNavigationProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const highlightRef = useRef<HTMLSpanElement>(null)
  const activeIndex = items.findIndex((item) => item.active)
  const previousIndex = useRef(activeIndex)

  useLayoutEffect(() => {
    const from = previousIndex.current
    previousIndex.current = activeIndex
    const list = listRef.current
    const highlight = highlightRef.current
    if (!list || !highlight || from === activeIndex || from < 0 || activeIndex < 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const slots = list.querySelectorAll<HTMLElement>(':scope > li')
    const box = (index: number) => ({ transform: `translateX(${slots[index].offsetLeft}px)`, width: `${slots[index].offsetWidth}px` })
    const animation = highlight.animate(
      [
        { ...box(from), opacity: 1 },
        { ...box(activeIndex), opacity: 1, offset: 0.5 },
        { ...box(activeIndex), opacity: 0 },
      ],
      { duration: CHANGE_MS, easing: 'ease-out' },
    )
    return () => animation.cancel()
  }, [activeIndex])

  return (
    <nav
      aria-label={label}
      className={cn(
        'z-10 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur',
        fixed && 'fixed inset-x-0 bottom-0',
        className,
      )}
    >
      <ul ref={listRef} className="relative m-0 mx-auto flex h-16 max-w-3xl list-none p-0">
        {/* The sliding highlight, hidden at rest: only the change of page shows it. */}
        <span
          ref={highlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1.5 left-0 rounded-2xl bg-primary/15 opacity-0"
        />
        {items.map(({ href, label: itemLabel, icon: Icon, active, className: itemClassName }) => (
          <li key={href} className="relative flex-1">
            {renderLink({
              href,
              'aria-current': active ? 'page' : undefined,
              className: cn(
                'group/nav flex h-full flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                active ? 'text-primary-ink' : 'text-muted-foreground hover:text-foreground',
                itemClassName,
              ),
              children: (
                <>
                  <span className="flex h-8 w-14 items-center justify-center">
                    {Icon && (
                      <Icon
                        className={cn(
                          'size-6 transition-transform group-active/nav:scale-90 motion-reduce:transition-none',
                          active && 'animate-bounce-in motion-reduce:animate-none',
                        )}
                      />
                    )}
                  </span>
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
