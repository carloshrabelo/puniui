import { type MouseEvent, type RefObject, useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion'
import { cn } from '../../lib/utils'

export type AnchorItem = {
  /** The section's id, with `#`. */
  href: string
  title: string
  /** Sub-sections, shown indented (vertical only). */
  children?: readonly AnchorItem[]
}

export type AnchorProps = {
  items: readonly AnchorItem[]
  /** Accessible name of the navigation. */
  label?: string
  direction?: 'vertical' | 'horizontal'
  /** Height of what covers the top of the page (e.g. a sticky header), in pixels: sections scroll to just below it. */
  offset?: number
  /** The scrolling element that holds the sections, instead of the page. */
  container?: RefObject<HTMLElement | null>
  /** Called with the `href` of the section in view. */
  onChange?: (href: string) => void
  className?: string
}

const flatten = (items: readonly AnchorItem[]): AnchorItem[] => items.flatMap((item) => [item, ...flatten(item.children ?? [])])

/**
 * A table of contents for a long page: it marks the section in view as you scroll, and its links scroll to their
 * section (smoothly, unless the user asked for less motion) and move the focus there.
 */
export function Anchor({ items, label = 'On this page', direction = 'vertical', offset = 0, container, onChange, className }: AnchorProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [active, setActive] = useState(items[0]?.href)
  const hrefs = flatten(items).map((item) => item.href)
  const key = hrefs.join(' ')

  useEffect(() => {
    const root = container?.current ?? null
    const targets = hrefs.map((href) => document.getElementById(decodeURIComponent(href.slice(1)))).filter((el) => el !== null)
    if (targets.length === 0) return
    const visible = new Set<Element>()
    // A section counts as in view while it crosses the top half of the scroll area, below the offset.
    const observer = new IntersectionObserver(
      (entries) => {
        // A section that only touches the edge (ratio 0), like the one just above a section scrolled to, does not count.
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        const first = targets.find((target) => visible.has(target))
        if (first) setActive(`#${first.id}`)
      },
      // 1px lower than the offset: the section that ends exactly where a scrolled-to section starts stays out.
      { root, rootMargin: `-${offset + 1}px 0px -50% 0px` },
    )
    for (const target of targets) observer.observe(target)
    return () => observer.disconnect()
    // `key` stands for the list of hrefs.
  }, [key, offset, container])

  useEffect(() => {
    if (active) onChange?.(active)
  }, [active])

  const go = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.getElementById(decodeURIComponent(href.slice(1)))
    if (!target) return
    event.preventDefault()
    const behavior = reducedMotion ? 'auto' : 'smooth'
    const root = container?.current
    if (root) {
      const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - offset
      root.scrollTo({ top, behavior })
    } else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior })
    // The focus follows, so the next Tab continues in that section.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
    history.replaceState(null, '', href)
    setActive(href)
  }

  const vertical = direction === 'vertical'
  const link = (item: AnchorItem, depth: number) => {
    const current = active === item.href
    return (
      <li key={item.href}>
        <a
          href={item.href}
          aria-current={current ? 'location' : undefined}
          onClick={(event) => go(event, item.href)}
          className={cn(
            'block text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
            vertical ? cn('-ml-0.5 border-l-2 py-1.5 pr-2', depth > 0 ? 'pl-7' : 'pl-4') : 'border-b-2 px-1 py-2 whitespace-nowrap',
            current ? 'border-primary font-bold text-primary-ink' : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {item.title}
        </a>
        {vertical && item.children && item.children.length > 0 && (
          <ul className="m-0 list-none p-0">{item.children.map((child) => link(child, depth + 1))}</ul>
        )}
      </li>
    )
  }

  return (
    <nav aria-label={label} className={className}>
      <ul
        className={cn('m-0 list-none p-0', vertical ? 'border-l-2 border-border' : 'flex gap-4 overflow-x-auto border-b-2 border-border')}
      >
        {items.map((item) => link(item, 0))}
      </ul>
    </nav>
  )
}
