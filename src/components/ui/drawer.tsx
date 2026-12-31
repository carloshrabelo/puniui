import { type ReactNode, useId } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { Modal, type ModalCloseReason } from './modal'
import { usePresence } from '../../hooks/use-presence'

const CloseIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" className="size-5">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

// React types `onCancel` only on <dialog>, but any element can catch the bubbling synthetic event.
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom'
export type DrawerSize = 'small' | 'medium' | 'large'

// Where the <dialog> sits: against one edge of the screen, full height (or full width for top and bottom).
const edge: Record<DrawerPlacement, string> = {
  right: 'my-0 mr-0 ml-auto h-dvh max-h-dvh p-0',
  left: 'my-0 mr-auto ml-0 h-dvh max-h-dvh p-0',
  top: 'mx-0 mt-0 mb-auto w-full max-w-none p-0',
  bottom: 'mx-0 mt-auto mb-0 w-full max-w-none p-0',
}

// The panel's rounded inner corners: only the side that faces the page is rounded.
const surface: Record<DrawerPlacement, string> = {
  right: 'h-full rounded-l-2xl border-l-2',
  left: 'h-full rounded-r-2xl border-r-2',
  top: 'w-full rounded-b-2xl border-b-4',
  bottom: 'w-full rounded-t-2xl border-t-2',
}

const sizes: Record<'horizontal' | 'vertical', Record<DrawerSize, string>> = {
  // Full width on phones (but never wider than the screen), the chosen width from the sm breakpoint.
  horizontal: { small: 'w-full sm:w-80', medium: 'w-full sm:w-[28rem]', large: 'w-full sm:w-[42rem]' },
  vertical: { small: 'h-[30dvh]', medium: 'h-[50dvh]', large: 'h-[80dvh]' },
}

// Where the panel slides in from.
const hidden: Record<DrawerPlacement, string> = {
  right: 'translate-x-full',
  left: '-translate-x-full',
  top: '-translate-y-full',
  bottom: 'translate-y-full',
}

export type DrawerProps = {
  open: boolean
  onClose: (reason: ModalCloseReason | 'closeButton') => void
  /** Accessible name, shown as the header. */
  title: ReactNode
  children?: ReactNode
  /** Bottom bar, e.g. "Cancel" and "Apply". */
  footer?: ReactNode
  /** Edge it slides in from. */
  placement?: DrawerPlacement
  /** Width for left and right, height for top and bottom; capped at the screen size. */
  size?: DrawerSize
  /** Hides the ✕ in the header. */
  hideCloseButton?: boolean
  closeLabel?: string
  /** A click on the backdrop does not close it, e.g. a form with unsaved changes. */
  disableBackdropClick?: boolean
  className?: string
}

/**
 * A panel that slides in from an edge of the screen over the page, for filters, details or a form that keeps the page
 * in view. It is a Modal: the focus stays inside, Esc and a click on the backdrop close it, and the focus goes back to
 * the button that opened it. Drawers can open inside drawers; each closes on its own.
 */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  placement = 'right',
  size = 'small',
  hideCloseButton = false,
  closeLabel = 'Close',
  disableBackdropClick = false,
  className,
}: DrawerProps) {
  const id = useId()
  // Same timing as the Modal, which fades the backdrop while the panel slides.
  const { shown } = usePresence(open, 200)
  const horizontal = placement === 'left' || placement === 'right'
  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={`${id}-title`}
      disableBackdropClick={disableBackdropClick}
      // The <dialog> itself stays still (no fade or zoom); only the panel moves. `overflow-visible`: a <dialog> scrolls
      // its overflow by default, so a panel pushed out to the right or bottom would scroll into place instead of sliding.
      className={cn(edge[placement], 'scale-none overflow-visible opacity-100')}
    >
      <div
        className={cn(
          'flex max-h-dvh max-w-[100vw] flex-col border-border bg-card text-card-foreground shadow-md transition-transform duration-200 ease-out motion-reduce:transition-none',
          surface[placement],
          sizes[horizontal ? 'horizontal' : 'vertical'][size],
          // translate-none, not translate-x-0: a translate makes the panel the box that fixed layers inside it are placed in.
          shown ? 'translate-none' : hidden[placement],
          className,
        )}
      >
        {/* Not a <header>: in a dialog it would count as the page's own banner landmark (and <footer> as contentinfo). */}
        <div className="flex items-center gap-2 border-b-2 border-border px-5 py-3">
          <h2 id={`${id}-title`} className="m-0 min-w-0 flex-1 truncate text-lg font-bold">
            {title}
          </h2>
          {!hideCloseButton && (
            <IconButton label={closeLabel} icon={<CloseIcon />} size="small" edge="end" onClick={() => onClose('closeButton')} />
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-sm">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t-2 border-border px-5 py-3">{footer}</div>}
      </div>
    </Modal>
  )
}
