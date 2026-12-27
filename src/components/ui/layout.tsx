import { createContext, type HTMLAttributes, type ReactNode, useContext, useEffect, useId } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'

/** Whether the Sider around a component is collapsed, e.g. to show only icons. */
const SiderContext = createContext(false)
export const useSiderCollapsed = () => useContext(SiderContext)

type Region = {
  /** The region's content. */
  children?: ReactNode
  /** Classes added to the element, e.g. a height on the outer Layout. */
  className?: string
}

export type LayoutProps = HTMLAttributes<HTMLDivElement> & Region

/**
 * The frame of a page: Header, Content and Footer stacked, or a Sider beside them. Nest a Layout to put the Sider next
 * to the content only. Give the outer Layout a height (e.g. `min-h-dvh`).
 */
export function Layout({ className, ...props }: LayoutProps) {
  return (
    <div
      className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-background text-foreground has-[>[data-layout-sider]]:flex-row', className)}
      {...props}
    />
  )
}

export type LayoutHeaderProps = HTMLAttributes<HTMLElement> &
  Region & {
    /** Stays at the top while the content scrolls (default). */
    sticky?: boolean
  }

/** The top bar: 56px, a card surface with a 2px line under it, like the App Bar. Lay out its content as children. */
export function Header({ sticky = true, className, children, ...props }: LayoutHeaderProps) {
  return (
    <header
      className={cn(
        'z-10 flex h-14 shrink-0 items-center gap-2 border-b-2 border-border bg-card px-4 text-card-foreground md:px-6',
        sticky && 'sticky top-0',
        className,
      )}
      {...props}
    >
      {children}
    </header>
  )
}

export type LayoutContentProps = HTMLAttributes<HTMLElement> & Region

/** The main area: takes the free space, with the page padding. */
export function Content({ className, ...props }: LayoutContentProps) {
  return <main className={cn('min-w-0 flex-1 p-4 md:p-6', className)} {...props} />
}

/** The bottom bar: small muted text with a 2px line above it. */
export function Footer({ className, ...props }: LayoutContentProps) {
  return (
    <footer className={cn('shrink-0 border-t-2 border-border px-4 py-4 text-sm text-muted-foreground md:px-6', className)} {...props} />
  )
}

const breakpoints = { sm: '(min-width: 40rem)', md: '(min-width: 48rem)', lg: '(min-width: 64rem)', xl: '(min-width: 80rem)' }

export type SiderProps = {
  /** Accessible name of the side area, e.g. "Main". */
  label: string
  children: ReactNode
  /** A button at the bottom that collapses and expands the Sider. */
  collapsible?: boolean
  /** Collapsed or expanded, when you keep the state yourself. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapse?: (collapsed: boolean, reason: 'trigger' | 'breakpoint') => void
  /** Collapses below this breakpoint and expands above it. */
  breakpoint?: keyof typeof breakpoints
  /** Width when expanded and when collapsed, as Tailwind classes. */
  widthClassName?: string
  collapsedWidthClassName?: string
  /** Accessible names of the trigger, for translation. */
  collapseLabel?: string
  expandLabel?: string
  className?: string
}

const Chevron = ({ flipped }: { flipped: boolean }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('size-5 transition-transform motion-reduce:transition-none', flipped && 'rotate-180')}
  >
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

/**
 * The side column, usually with a SideNav. Collapsed, it narrows to the icons: links inside keep their text for
 * screen readers only, and `useSiderCollapsed()` tells your own content.
 */
export function Sider({
  label,
  children,
  collapsible = false,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapse,
  breakpoint,
  widthClassName = 'w-64',
  collapsedWidthClassName = 'w-20',
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  className,
}: SiderProps) {
  const [collapsed, setCollapsed] = useControllableState({ value: controlled, defaultValue: defaultCollapsed })
  const id = useId()
  const set = (next: boolean, reason: 'trigger' | 'breakpoint') => {
    setCollapsed(next)
    onCollapse?.(next, reason)
  }

  useEffect(() => {
    if (!breakpoint) return
    const media = window.matchMedia(breakpoints[breakpoint])
    const update = () => {
      setCollapsed(!media.matches)
      onCollapse?.(!media.matches, 'breakpoint')
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
    // Only the breakpoint matters; the callbacks are read when it changes.
  }, [breakpoint])

  return (
    <SiderContext value={collapsed}>
      <aside
        data-layout-sider=""
        data-collapsed={collapsed || undefined}
        aria-label={label}
        className={cn(
          'flex shrink-0 flex-col overflow-hidden border-r-2 border-border bg-card text-card-foreground transition-[width] duration-200 ease-out motion-reduce:transition-none',
          collapsed ? collapsedWidthClassName : widthClassName,
          // Collapsed, links show only their icon; the text stays for screen readers (font size 0, not hidden).
          collapsed && '[&_a]:justify-center [&_a]:gap-0 [&_a]:px-0 [&_a]:text-[0px]',
          className,
        )}
      >
        <div id={`${id}-content`} className="min-h-0 flex-1 overflow-y-auto p-3">
          {children}
        </div>
        {collapsible && (
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-controls={`${id}-content`}
            aria-label={collapsed ? expandLabel : collapseLabel}
            title={collapsed ? expandLabel : collapseLabel}
            onClick={() => set(!collapsed, 'trigger')}
            className="flex h-12 shrink-0 cursor-pointer items-center justify-center border-t-2 border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <Chevron flipped={collapsed} />
          </button>
        )}
      </aside>
    </SiderContext>
  )
}
