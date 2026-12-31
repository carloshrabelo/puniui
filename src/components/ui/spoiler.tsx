import { type FocusEvent, type ReactNode, useId, useRef } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { useElementSize } from '../../hooks/use-element-size'
import { cn } from '../../lib/utils'
import { focusRing } from './button'
import { CaretDownIcon } from './icons'

export type SpoilerProps = {
  children: ReactNode
  /** Height that shows while closed, in pixels. Shorter content gets no button. */
  maxHeight?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Texts of the button. */
  showLabel?: string
  hideLabel?: string
  className?: string
}

/** Cuts long content at a height, with a button that shows the rest. */
export function Spoiler({
  children,
  maxHeight = 120,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  showLabel = 'Show more',
  hideLabel = 'Show less',
  className,
}: SpoilerProps) {
  const [open, setOpen] = useControllableState({ value: controlled, defaultValue: defaultOpen, onChange: onOpenChange })
  const rootRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [contentRef, content] = useElementSize<HTMLDivElement>()
  const id = useId()
  const long = content.height > maxHeight
  const cut = long && !open

  // A link in the hidden part got the focus: show everything. The browser has already scrolled the box to it by now.
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    const box = boxRef.current
    if (!cut || !box) return
    const bottom = event.target.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop
    if (bottom <= maxHeight) return
    box.scrollTop = 0
    setOpen(true)
  }

  return (
    <div ref={rootRef} className={className}>
      <div
        ref={boxRef}
        id={id}
        onFocus={onFocus}
        className={cn(
          'overflow-hidden transition-[max-height] duration-300 ease-out motion-reduce:transition-none',
          cut && 'mask-[linear-gradient(#000_calc(100%-3rem),transparent)]',
        )}
        // Until it is measured, the content is cut too, so the page does not jump.
        style={{ maxHeight: open ? content.height || undefined : maxHeight }}
      >
        <div ref={contentRef} className="flow-root">
          {children}
        </div>
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setOpen(!open)
            // Closing a long text from its end would leave the reader far below it.
            if (open && (rootRef.current?.getBoundingClientRect().top ?? 0) < 0) rootRef.current?.scrollIntoView({ block: 'start' })
          }}
          className={cn(
            'mt-1 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg text-sm font-bold text-primary-ink hover:underline',
            focusRing,
          )}
        >
          {open ? hideLabel : showLabel}
          <CaretDownIcon className={cn('size-4 transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
        </button>
      )}
    </div>
  )
}
