import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'

const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const icons = {
  success: (
    <svg aria-hidden="true" {...svg} className="size-6">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.75 2.75L16 9.75" />
    </svg>
  ),
  info: (
    <svg aria-hidden="true" {...svg} className="size-6">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.75v.25" />
    </svg>
  ),
  warning: (
    <svg aria-hidden="true" {...svg} className="size-6">
      <path d="M10.3 4.2L2.9 17.5a2 2 0 001.7 3h14.8a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z" />
      <path d="M12 9.5v4.5M12 17.25v.25" />
    </svg>
  ),
  error: (
    <svg aria-hidden="true" {...svg} className="size-6">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </svg>
  ),
}

// Status colours, written out in full so Tailwind finds them. standard: tinted; filled: solid; outlined: card.
export const alertVariants = cva('flex items-start gap-3 rounded-2xl border-2 px-4 py-3 text-sm', {
  variants: {
    severity: { success: '', info: '', warning: '', error: '' },
    variant: { standard: 'text-foreground', filled: 'border-b-4', outlined: 'bg-card text-card-foreground' },
  },
  compoundVariants: [
    { severity: 'success', variant: 'standard', className: 'border-success/40 bg-success/10 [--alert-ink:var(--success-ink)]' },
    { severity: 'info', variant: 'standard', className: 'border-info/40 bg-info/10 [--alert-ink:var(--info-ink)]' },
    { severity: 'warning', variant: 'standard', className: 'border-warning/60 bg-warning/15 [--alert-ink:var(--warning-ink)]' },
    { severity: 'error', variant: 'standard', className: 'border-destructive/40 bg-destructive/10 [--alert-ink:var(--destructive-ink)]' },
    { severity: 'success', variant: 'filled', className: 'border-success-shadow bg-success text-success-foreground' },
    { severity: 'info', variant: 'filled', className: 'border-info-shadow bg-info text-info-foreground' },
    { severity: 'warning', variant: 'filled', className: 'border-warning-shadow bg-warning text-warning-foreground' },
    { severity: 'error', variant: 'filled', className: 'border-destructive-shadow bg-destructive text-destructive-foreground' },
    { severity: 'success', variant: 'outlined', className: 'border-success [--alert-ink:var(--success-ink)]' },
    { severity: 'info', variant: 'outlined', className: 'border-info [--alert-ink:var(--info-ink)]' },
    { severity: 'warning', variant: 'outlined', className: 'border-warning [--alert-ink:var(--warning-ink)]' },
    { severity: 'error', variant: 'outlined', className: 'border-destructive [--alert-ink:var(--destructive-ink)]' },
  ],
  defaultVariants: { severity: 'success', variant: 'standard' },
})

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> &
  VariantProps<typeof alertVariants> & {
    /** Bold first line. */
    title?: ReactNode
    /** Replaces the severity icon; `false` hides it. */
    icon?: ReactNode | false
    /** Elements on the right, e.g. a small button. Replaces the close button. */
    action?: ReactNode
    /** Shows an ✕ that calls it. */
    onClose?: () => void
    closeText?: string
  }

const CloseIcon = () => (
  <svg aria-hidden="true" {...svg} strokeWidth={2.75} className="size-4">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

/**
 * A short, important message in a status colour: success, info, warning or error. Errors and warnings are announced
 * at once (`role="alert"`); the others politely (`role="status"`). Render it when the message appears, not before.
 */
export function Alert({
  severity = 'success',
  variant = 'standard',
  title,
  icon,
  action,
  onClose,
  closeText = 'Close',
  role,
  className,
  children,
  ...props
}: AlertProps) {
  const filled = variant === 'filled'
  const sev = severity ?? 'success'
  return (
    <div
      role={role ?? (sev === 'error' || sev === 'warning' ? 'alert' : 'status')}
      className={cn(alertVariants({ severity, variant }), className)}
      {...props}
    >
      {icon !== false && (
        <span className={cn('inline-flex shrink-0', !filled && 'text-[color:var(--alert-ink)]')}>{icon ?? icons[sev]}</span>
      )}
      <div className="min-w-0 flex-1 self-center py-0.5">
        {title && <p className={cn('m-0 font-bold', !filled && 'text-[color:var(--alert-ink)]')}>{title}</p>}
        {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
      </div>
      {(action ?? onClose) && (
        <div className="-my-1 -mr-2 flex shrink-0 items-center gap-1">
          {action ?? (
            <IconButton
              label={closeText}
              size="small"
              icon={<CloseIcon />}
              onClick={onClose}
              className="text-current hover:bg-black/10 hover:text-current dark:hover:bg-white/10"
            />
          )}
        </div>
      )}
    </div>
  )
}
