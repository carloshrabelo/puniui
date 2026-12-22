import { cn } from '../../lib/utils'

const colors = {
  primary: 'bg-primary',
  success: 'bg-success',
  error: 'bg-destructive',
  warning: 'bg-warning',
  info: 'bg-info',
}

export type ProgressBarProps = {
  /** Progress from 0 to `max`. Leave it out for an indeterminate bar (work in progress, size unknown). */
  value?: number
  max?: number
  /** Accessible name. Also shown above the bar with `showLabel`. */
  label: string
  showLabel?: boolean
  /** Shows the percentage above the bar. */
  showValue?: boolean
  /** Text read by screen readers instead of the number, e.g. "12 of 28". */
  valueText?: string
  color?: keyof typeof colors
  className?: string
}

/** Horizontal progress bar (role="progressbar"). */
export function ProgressBar({
  value,
  max = 100,
  label,
  showLabel = false,
  showValue = false,
  valueText,
  color = 'primary',
  className,
}: ProgressBarProps) {
  const determinate = value !== undefined
  const percent = determinate && max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0
  return (
    <div className={cn('space-y-1', className)}>
      {(showLabel || (showValue && determinate)) && (
        <div className="flex justify-between gap-2 text-xs text-muted-foreground">
          <span>{showLabel && label}</span>
          {showValue && determinate && <span className="tabular-nums">{percent}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={determinate ? 0 : undefined}
        aria-valuemax={determinate ? max : undefined}
        aria-valuenow={determinate ? value : undefined}
        aria-valuetext={determinate ? valueText : undefined}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            'h-full rounded-full',
            colors[color],
            determinate
              ? 'transition-[width] duration-500'
              : 'w-2/5 animate-progress-indeterminate motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-50',
          )}
          style={determinate ? { width: `${percent}%` } : undefined}
        />
      </div>
    </div>
  )
}
