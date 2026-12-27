import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { Button, type ButtonProps } from './button'
import { Popover } from './popover'
import type { Placement } from './popper'

const WarningIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.25}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="mt-0.5 size-5 shrink-0 text-warning-ink"
  >
    <path d="M10.3 4.2L2.9 17.5a2 2 0 001.7 3h14.8a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z" />
    <path d="M12 9.5v4.5M12 17.25v.25" />
  </svg>
)

/** Focuses what `find` returns as soon as it exists (floating layers fill their portal a frame or two late). */
function focusSoon(find: () => HTMLElement | null | undefined) {
  let tries = 0
  let frame = 0
  const attempt = () => {
    const element = find()
    if (element) element.focus()
    else if (tries++ < 10) frame = requestAnimationFrame(attempt)
  }
  frame = requestAnimationFrame(attempt)
  return () => cancelAnimationFrame(frame)
}

type TriggerProps = {
  ref?: Ref<HTMLElement>
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void
  'aria-haspopup'?: 'dialog'
  'aria-expanded'?: boolean
  'aria-controls'?: string
}

export type PopconfirmProps = {
  /** The question, also the accessible name: "Delete this event?" */
  title: string
  /** More about what will happen. */
  description?: ReactNode
  /** The element that opens it, usually a button. It gets the click handler and the ARIA attributes. */
  children: ReactElement<TriggerProps>
  /**
   * Called on OK. Return a promise to keep the popover open with a spinner on OK until it settles: it closes when the
   * promise resolves and stays open when it rejects.
   */
  onConfirm?: () => void | Promise<unknown>
  onCancel?: () => void
  okText?: string
  cancelText?: string
  /** Colour of OK, e.g. `error` for a destructive action. */
  okColor?: ButtonProps['color']
  /** Replaces the warning icon; `false` hides it. */
  icon?: ReactNode | false
  /** Open or closed, when you keep the state yourself. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  placement?: Placement
  /** Opening is turned off: a click on the element does its own thing. */
  disabled?: boolean
  className?: string
}

/**
 * Asks to confirm an action right where it was started, in a small popover next to the button: a lighter
 * alternative to a dialog for actions that are easy to undo or not too serious. The focus moves to Cancel, so Enter does
 * not confirm by accident; Esc, a press outside and Cancel close it, and the focus returns to the button.
 */
export function Popconfirm({
  title,
  description,
  children,
  onConfirm,
  onCancel,
  okText = 'OK',
  cancelText = 'Cancel',
  okColor,
  icon,
  open: openProp,
  onOpenChange,
  placement = 'top',
  disabled = false,
  className,
}: PopconfirmProps) {
  const id = useId()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [openState, setOpenState] = useState(false)
  const [loading, setLoading] = useState(false)
  const open = openProp ?? openState
  const cancelRef = useRef<HTMLButtonElement>(null)
  // Cancel gets the focus, so a quick Enter does not confirm by accident.
  useEffect(() => (open ? focusSoon(() => cancelRef.current) : undefined), [open])
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const cancel = () => {
    if (loading) return
    setOpen(false)
    onCancel?.()
  }

  const confirm = async () => {
    const result = onConfirm?.()
    if (!(result instanceof Promise)) {
      setOpen(false)
      return
    }
    setLoading(true)
    try {
      await result
      setOpen(false)
    } catch {
      // Stays open, so the user can try again or cancel.
    } finally {
      setLoading(false)
    }
  }

  // A stable ref callback (a new one on every render would reset the anchor each time), forwarding to the child's ref.
  const childRef = useRef<Ref<HTMLElement> | undefined>(undefined)
  childRef.current = isValidElement(children) ? children.props.ref : undefined
  const triggerRef = useCallback((node: HTMLElement | null) => {
    setAnchor(node)
    const ref = childRef.current
    if (typeof ref === 'function') ref(node)
    else if (ref && typeof ref === 'object') (ref as { current: HTMLElement | null }).current = node
  }, [])

  if (!isValidElement(children)) return children
  const trigger = cloneElement(children, {
    ref: triggerRef,
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      children.props.onClick?.(event)
      if (!disabled && !event.defaultPrevented) setOpen(!open)
    },
    'aria-haspopup': disabled ? undefined : 'dialog',
    'aria-expanded': disabled ? undefined : open,
    'aria-controls': open ? id : undefined,
  })

  return (
    <>
      {trigger}
      <Popover open={open} onClose={cancel} anchorEl={anchor} placement={placement} label={title} id={id} className={className}>
        <div className="flex max-w-xs gap-3">
          {icon !== false && (icon ?? <WarningIcon />)}
          <div className="min-w-0 flex-1">
            <p className="m-0 font-bold">{title}</p>
            {description && <div className="mt-1 text-sm text-muted-foreground">{description}</div>}
            <div className="mt-3 flex justify-end gap-2">
              <Button ref={cancelRef} size="small" variant="secondary" onClick={cancel} disabled={loading}>
                {cancelText}
              </Button>
              <Button size="small" color={okColor} onClick={() => void confirm()} loading={loading}>
                {okText}
              </Button>
            </div>
          </div>
        </div>
      </Popover>
    </>
  )
}
