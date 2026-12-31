import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useHotkey } from '../../hooks/use-hotkey'
import { cn } from '../../lib/utils'
import { type Placement, Popper } from './popper'

export type HoverCardProps = {
  /** The link or button the card is about. */
  children: ReactNode
  /** What the card shows. */
  content: ReactNode
  placement?: Placement
  /** How long the pointer rests on the link before the card opens, in ms. */
  openDelay?: number
  /** How long the card stays after the pointer leaves, in ms: time to move onto it. */
  closeDelay?: number
  /** Classes of the card, e.g. its width. */
  className?: string
}

/**
 * A preview of what is behind a link, such as a person or an event, on hover or keyboard focus. Touch screens never
 * show it and the keyboard cannot go inside, so it must only repeat what the link leads to. For anything else, use a
 * Popover.
 */
export function HoverCard({ children, content, placement = 'bottom-start', openDelay = 400, closeDelay = 200, className }: HoverCardProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const change = (next: boolean, delay: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), delay)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useHotkey('escape', () => change(false, 0), { enabled: open, enableInFields: true })

  return (
    // React sends the card's pointer events here too, although it is at the end of the page: over it, it stays open.
    <span
      onPointerEnter={(event) => event.pointerType !== 'touch' && change(true, open ? 0 : openDelay)}
      onPointerLeave={() => change(false, closeDelay)}
    >
      <span
        ref={setAnchor}
        className="inline-block"
        onFocus={(event) => event.target.matches(':focus-visible') && change(true, 0)}
        onBlur={() => change(false, 0)}
        onClick={() => change(false, 0)}
      >
        {children}
      </span>
      <Popper open={open} anchorEl={anchor} placement={placement}>
        <div
          className={cn(
            'w-72 max-w-[calc(100vw-1rem)] rounded-2xl border-2 border-b-4 border-border bg-popover p-4 text-popover-foreground shadow-md',
            className,
          )}
        >
          {content}
        </div>
      </Popper>
    </span>
  )
}
