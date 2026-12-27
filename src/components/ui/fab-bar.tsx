import { type ReactNode, useEffect, useRef } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { Fab, type FabProps } from './fab'
import { CaretDownIcon } from './icons'

export type FabBarProps = {
  /** Content of the bar, e.g. filters. */
  children: ReactNode
  /** Icon of the floating button the bar turns into. */
  icon: ReactNode
  /** Name of the floating button, e.g. "Show calendars"; the badge is added to it. */
  openLabel: string
  /** Name of the button that hides the bar. */
  closeLabel?: string
  /** Counter on the floating button, e.g. how many filters are on. */
  badge?: ReactNode
  /** What screen readers hear for the badge, e.g. "3 on". */
  badgeLabel?: string
  fabColor?: FabProps['color']
  /** Open (the bar) or closed (the floating button). Leave it out to let the component keep it. */
  open?: boolean
  defaultOpen?: boolean
  /** Called on every change, e.g. to remember the choice. */
  onOpenChange?: (open: boolean) => void
  /** Classes of the bar, e.g. `bottom-16` to sit above a bottom navigation. */
  className?: string
  /** Classes of the floating button's holder, e.g. `bottom-20` to float above a bottom navigation. */
  fabClassName?: string
}

/**
 * A bar stuck to the bottom of its scroll area while the content scrolls under it. Its arrow hides it, and it becomes a
 * floating button (with a counter) that brings it back. The focus follows to the button that appears.
 */
export function FabBar({
  children,
  icon,
  openLabel,
  closeLabel = 'Hide',
  badge,
  badgeLabel,
  fabColor,
  open: controlled,
  defaultOpen = true,
  onOpenChange,
  className,
  fabClassName,
}: FabBarProps) {
  const [open, setOpen] = useControllableState({ value: controlled, defaultValue: defaultOpen, onChange: onOpenChange })
  const fabRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  // Only after a click here: the button that was clicked disappears, so the focus moves to the one that replaces it.
  const toggled = useRef(false)
  useEffect(() => {
    if (!toggled.current) return
    toggled.current = false
    ;(open ? closeRef : fabRef).current?.focus()
  }, [open])

  const set = (next: boolean) => {
    toggled.current = true
    setOpen(next)
  }

  if (!open)
    return (
      // No height and no pointer events: the content keeps its place and stays clickable around the button.
      <div className={cn('pointer-events-none sticky bottom-4 z-10 h-0', fabClassName)}>
        <Fab
          ref={fabRef}
          label={openLabel}
          icon={icon}
          badge={badge}
          badgeLabel={badgeLabel}
          color={fabColor}
          aria-expanded={false}
          onClick={() => set(true)}
          className="pointer-events-auto absolute right-4 bottom-0 motion-safe:animate-pop-in"
        />
      </div>
    )

  return (
    <div
      className={cn(
        'sticky bottom-0 z-10 flex items-center gap-2 border-t-2 border-border bg-card/95 px-4 py-2 backdrop-blur motion-safe:animate-slide-up',
        className,
      )}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <IconButton
        ref={closeRef}
        label={closeLabel}
        icon={<CaretDownIcon className="size-5" />}
        aria-expanded
        onClick={() => set(false)}
        className="size-10"
      />
    </div>
  )
}
