import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { REDUCED_MOTION_QUERY } from '../../hooks/use-prefers-reduced-motion'
import { cn } from '../../lib/utils'
import { Portal, topLayerPopover, topLayerReset, useTopLayer } from './portal'
import { Spinner } from './spinner'

export type ToastColor = 'default' | 'success' | 'error' | 'info' | 'warning'
/** A toast's look: one of the colours, or the spinner while something loads. */
type ToastLook = ToastColor | 'loading'
export type ToastPlacement = 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export type ToastOptions = {
  /** Closes after this many ms; `null` keeps it until dismissed. Loading toasts stay by default. */
  duration?: number | null
  /** Corner or edge of the screen. Messages go top center and notifications top right by default. */
  placement?: ToastPlacement
  /** Elements at the end, e.g. an "Undo" button. */
  action?: ReactNode
  /** Reuses a toast: an existing one with this id is updated instead of a new one added. */
  id?: string
  onClose?: () => void
}

export type NotifyOptions = ToastOptions & {
  title: ReactNode
  description?: ReactNode
  color?: ToastColor
  /** Hides the ✕. */
  hideCloseButton?: boolean
}

type Toast = {
  id: string
  kind: 'message' | 'notification'
  look: ToastLook
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  duration: number | null
  placement: ToastPlacement
  hideCloseButton: boolean
  onClose?: () => void
  /** Playing the exit animation. */
  closing: boolean
  /** Bumped on every update, to restart the timer and announce the new text. */
  version: number
}

/** Time to play the exit animation before a toast is removed. */
const EXIT_MS = 200

const defaultDuration = (kind: Toast['kind'], look: ToastLook) =>
  look === 'loading' ? null : kind === 'notification' ? 6000 : look === 'error' ? 6000 : 4000

// A tiny store outside React, so toasts can be shown from anywhere (event handlers, data code).
let toasts: Toast[] = []
const listeners = new Set<() => void>()
let counter = 0

function emit() {
  for (const listener of listeners) listener()
}

/** The mounted Toasters. Only the first one shows the toasts, so a second one does not repeat them. */
let toasters: object[] = []

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function upsert(kind: Toast['kind'], look: ToastLook, title: ReactNode, options: NotifyOptions | ToastOptions = {}) {
  const extra = options as Partial<NotifyOptions>
  const existing = options.id ? toasts.find((toast) => toast.id === options.id && !toast.closing) : undefined
  const id = existing?.id ?? options.id ?? `toast-${++counter}`
  const toast: Toast = {
    id,
    kind,
    look,
    title,
    description: extra.description,
    action: options.action,
    duration: options.duration === undefined ? defaultDuration(kind, look) : options.duration,
    placement: options.placement ?? existing?.placement ?? (kind === 'message' ? 'top' : 'top-right'),
    hideCloseButton: extra.hideCloseButton ?? false,
    onClose: options.onClose ?? existing?.onClose,
    closing: false,
    version: (existing?.version ?? 0) + 1,
  }
  toasts = existing ? toasts.map((item) => (item.id === id ? toast : item)) : [...toasts, toast]
  emit()
  return id
}

function dismiss(id?: string) {
  const targets = toasts.filter((toast) => !toast.closing && (id === undefined || toast.id === id))
  if (targets.length === 0) return
  toasts = toasts.map((toast) => (targets.includes(toast) ? { ...toast, closing: true } : toast))
  emit()
  for (const toast of targets) toast.onClose?.()
  const reduced = typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches
  window.setTimeout(
    () => {
      toasts = toasts.filter((toast) => !targets.some((target) => target.id === toast.id && toast.closing))
      emit()
    },
    reduced ? 0 : EXIT_MS,
  )
}

type MessageFn = (message: ReactNode, options?: ToastOptions) => string

/**
 * Short messages ("Event saved"), shown by the `<Toaster />` placed once in the app. Each call returns the toast's
 * id, to update it (`toast.success('Saved', { id })`) or close it (`toast.dismiss(id)`).
 */
export const toast = Object.assign(((message, options) => upsert('message', 'default', message, options)) as MessageFn, {
  success: ((message, options) => upsert('message', 'success', message, options)) as MessageFn,
  error: ((message, options) => upsert('message', 'error', message, options)) as MessageFn,
  info: ((message, options) => upsert('message', 'info', message, options)) as MessageFn,
  warning: ((message, options) => upsert('message', 'warning', message, options)) as MessageFn,
  /** Stays until updated: pass its id to `toast.success` or `toast.error` when the work ends. */
  loading: ((message, options) => upsert('message', 'loading', message, options)) as MessageFn,
  /** Shows `loading` while the promise runs, then `success` or `error`. Returns the promise. */
  promise<T>(
    promise: Promise<T>,
    messages: { loading: ReactNode; success: ReactNode | ((value: T) => ReactNode); error: ReactNode | ((error: unknown) => ReactNode) },
    options?: ToastOptions,
  ) {
    const id = upsert('message', 'loading', messages.loading, options)
    promise.then(
      (value) =>
        upsert('message', 'success', typeof messages.success === 'function' ? messages.success(value) : messages.success, {
          ...options,
          id,
        }),
      (error) =>
        upsert('message', 'error', typeof messages.error === 'function' ? messages.error(error) : messages.error, { ...options, id }),
    )
    return promise
  },
  /** Closes one toast, or all of them without an id. */
  dismiss,
})

/** A notification: a card with a title, a description and actions, in a corner. Returns its id. */
export function notify({ title, color = 'default', ...options }: NotifyOptions) {
  return upsert('notification', color, title, { title, ...options })
}
notify.dismiss = dismiss

const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const
const icons: Partial<Record<ToastLook, ReactNode>> = {
  success: (
    <svg aria-hidden="true" {...svg} className="size-5 shrink-0 text-success-ink">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.75 2.75L16 9.75" />
    </svg>
  ),
  info: (
    <svg aria-hidden="true" {...svg} className="size-5 shrink-0 text-info-ink">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.75v.25" />
    </svg>
  ),
  warning: (
    <svg aria-hidden="true" {...svg} className="size-5 shrink-0 text-warning-ink">
      <path d="M10.3 4.2L2.9 17.5a2 2 0 001.7 3h14.8a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z" />
      <path d="M12 9.5v4.5M12 17.25v.25" />
    </svg>
  ),
  error: (
    <svg aria-hidden="true" {...svg} className="size-5 shrink-0 text-destructive-ink">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  ),
  loading: <Spinner className="text-primary-ink" />,
}

const CloseIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" className="size-4">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

const stackPosition: Record<ToastPlacement, string> = {
  top: 'top-[calc(1rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 items-center',
  bottom: 'bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 items-center',
  'top-left': 'top-[calc(1rem+env(safe-area-inset-top))] left-4 items-start',
  'top-right': 'top-[calc(1rem+env(safe-area-inset-top))] right-4 items-end',
  'bottom-left': 'bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 items-start',
  'bottom-right': 'bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 items-end',
}

/** Plain text of a node, for the live region (screen readers get the words, not the markup). */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (typeof node === 'object' && 'props' in node) return textOf((node.props as { children?: ReactNode }).children)
  return ''
}

function ToastItem({ toast: item, paused, closeLabel }: { toast: Toast; paused: boolean; closeLabel: string }) {
  const [shown, setShown] = useState(false)
  const remaining = useRef(item.duration)
  const top = item.placement.startsWith('top')

  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setShown(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  // An update (e.g. loading → success) starts a fresh timer.
  useEffect(() => {
    remaining.current = item.duration
  }, [item.version, item.duration])

  useEffect(() => {
    if (paused || item.closing || remaining.current === null) return
    const started = Date.now()
    const timer = window.setTimeout(() => dismiss(item.id), remaining.current)
    return () => {
      window.clearTimeout(timer)
      if (remaining.current !== null) remaining.current = Math.max(0, remaining.current - (Date.now() - started))
    }
  }, [paused, item.closing, item.id, item.version])

  const visible = shown && !item.closing
  const icon = icons[item.look]
  const close = !item.hideCloseButton && (
    <button
      type="button"
      aria-label={closeLabel}
      onClick={() => dismiss(item.id)}
      className="-my-1 -mr-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <CloseIcon />
    </button>
  )

  return (
    <li
      data-look={item.look}
      onKeyDown={(event) => {
        if (event.key === 'Escape') dismiss(item.id)
      }}
      className={cn(
        'pointer-events-auto max-w-[calc(100vw-2rem)] border-2 border-b-4 border-border bg-popover text-popover-foreground shadow-md transition duration-200 ease-out motion-reduce:transition-none',
        item.kind === 'message'
          ? 'flex w-max items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-semibold sm:max-w-md'
          : 'flex w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl p-4 sm:w-80',
        visible ? 'translate-y-0 scale-100 opacity-100' : cn('scale-95 opacity-0', top ? '-translate-y-2' : 'translate-y-2'),
      )}
    >
      {icon && <span className={cn('flex', item.kind === 'notification' && 'mt-0.5')}>{icon}</span>}
      {item.kind === 'message' ? (
        <>
          <div className="min-w-0 flex-1">{item.title}</div>
          {item.action && <div className="-my-1 flex shrink-0 items-center gap-1">{item.action}</div>}
          {item.duration === null && item.look !== 'loading' && close}
        </>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <p className="m-0 font-bold">{item.title}</p>
            {item.description && <div className="mt-1 text-sm text-muted-foreground">{item.description}</div>}
            {item.action && <div className="mt-3 flex flex-wrap items-center gap-2">{item.action}</div>}
          </div>
          {close}
        </>
      )}
    </li>
  )
}

function Stack({ placement, items, closeLabel, label }: { placement: ToastPlacement; items: Toast[]; closeLabel: string; label: string }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const top = placement.startsWith('top')
  const stackRef = useRef<HTMLOListElement>(null)
  // In the top layer, so toasts show above an open modal; a new toast raises the stack above a dialog opened since.
  useTopLayer(stackRef, items.length > 0, items.map((item) => item.id).join())
  return (
    <ol
      ref={stackRef}
      popover={topLayerPopover}
      aria-label={label}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
      }}
      className={cn(
        'pointer-events-none fixed z-50 flex list-none gap-2',
        topLayerReset,
        // The newest toast sits next to the edge.
        top ? 'flex-col-reverse' : 'flex-col',
        stackPosition[placement],
      )}
    >
      {items.map((item) => (
        <ToastItem key={item.id} toast={item} paused={hovered || focused} closeLabel={closeLabel} />
      ))}
    </ol>
  )
}

export type ToasterProps = {
  /** How many toasts each corner shows at once; the others wait their turn. */
  max?: number
  /** Accessible name of each stack. */
  label?: string
  closeLabel?: string
}

/**
 * Shows the toasts from `toast(...)` and `notify(...)`. Place it once, near the root of the app. Screen readers hear
 * each toast when it appears or changes: errors and warnings at once, the rest when the reader is free. The timers
 * pause while the pointer or the focus is on a stack; Esc closes the focused toast.
 */
export function Toaster({ max = 5, label = 'Notifications', closeLabel = 'Close' }: ToasterProps) {
  const all = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => toasts,
  )
  const self = useRef({}).current
  const active = useSyncExternalStore(
    subscribe,
    () => toasters[0] === self,
    () => false,
  )
  useEffect(() => {
    toasters = [...toasters, self]
    emit()
    return () => {
      toasters = toasters.filter((toaster) => toaster !== self)
      emit()
    }
  }, [self])
  const [polite, setPolite] = useState('')
  const [assertive, setAssertive] = useState('')
  const announced = useRef(new Map<string, number>())

  useEffect(() => {
    if (!active) return
    for (const item of all) {
      if (item.closing || announced.current.get(item.id) === item.version) continue
      announced.current.set(item.id, item.version)
      const text = [textOf(item.title), textOf(item.description)].filter(Boolean).join('. ')
      if (item.look === 'error' || item.look === 'warning') setAssertive(text)
      else setPolite(text)
    }
  }, [all, active])

  if (!active) return null
  const placements = [...new Set(all.map((item) => item.placement))]
  return (
    <Portal>
      <div className="sr-only" role="status" aria-live="polite">
        {polite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive">
        {assertive}
      </div>
      {placements.map((placement) => {
        // A queue per corner: the oldest `max` show; closing ones keep their place while they animate out.
        const items = all.filter((item) => item.placement === placement)
        let open = 0
        const visible = items.filter((item) => item.closing || open++ < max)
        return <Stack key={placement} placement={placement} items={visible} closeLabel={closeLabel} label={label} />
      })}
    </Portal>
  )
}
