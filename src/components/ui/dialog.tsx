import { cva, type VariantProps } from 'class-variance-authority'
import { type ReactNode, useId } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { Modal, type ModalCloseReason } from './modal'

const CloseIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" className="size-5">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

const surface = cva(
  'flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-2xl border-2 border-b-4 border-border bg-card text-card-foreground shadow-md',
  {
    variants: {
      maxWidth: { xs: 'max-w-xs', sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' },
      fullScreen: { true: 'h-dvh max-h-dvh max-w-none rounded-none border-0' },
    },
    defaultVariants: { maxWidth: 'sm' },
  },
)

export type DialogProps = VariantProps<typeof surface> & {
  open: boolean
  onClose: (reason: ModalCloseReason | 'closeButton') => void
  title: ReactNode
  /** Short text under the title, read with the dialog when it opens. */
  description?: ReactNode
  children?: ReactNode
  /** Buttons at the bottom, right-aligned. Put the main action last. */
  actions?: ReactNode
  /** An ✕ in the corner. Its accessible name is `closeLabel`. */
  showCloseButton?: boolean
  closeLabel?: string
  /**
   * An alert dialog asks to confirm something important: role `alertdialog`, and a click on the backdrop does not
   * close it.
   */
  alert?: boolean
  className?: string
}

/**
 * A window over the page to finish a task or confirm a choice: title, content and actions on the card surface, in a
 * Modal (focus inside, Esc closes, page behind unreachable). It scrolls its content when it is too tall.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  showCloseButton = false,
  closeLabel = 'Close',
  alert = false,
  maxWidth,
  fullScreen,
  className,
}: DialogProps) {
  const id = useId()
  return (
    <Modal
      open={open}
      onClose={onClose}
      role={alert ? 'alertdialog' : 'dialog'}
      labelledBy={`${id}-title`}
      describedBy={description ? `${id}-description` : undefined}
      disableBackdropClick={alert}
      className={cn('w-full', fullScreen ? 'h-dvh p-0' : 'justify-center open:flex')}
    >
      <div className={cn(surface({ maxWidth, fullScreen }), className)}>
        {/* Not a <header>: in a dialog it would count as the page's own banner landmark (and <footer> as contentinfo). */}
        <div className="flex items-start gap-2 px-5 pt-5 pb-2">
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-title`} className="m-0 text-xl font-bold">
              {title}
            </h2>
            {description && (
              <p id={`${id}-description`} className="m-0 mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {showCloseButton && (
            <IconButton
              label={closeLabel}
              icon={<CloseIcon />}
              size="small"
              edge="end"
              onClick={() => onClose('closeButton')}
              className="-mt-1"
            />
          )}
        </div>
        {children && <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2 text-sm">{children}</div>}
        {actions && <div className="flex flex-wrap items-center justify-end gap-3 px-5 pt-3 pb-5">{actions}</div>}
      </div>
    </Modal>
  )
}
