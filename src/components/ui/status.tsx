import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

export const statusVariants = cva('relative inline-flex shrink-0 rounded-full align-middle forced-colors:bg-[CanvasText]', {
  variants: {
    color: {
      neutral: 'bg-muted-foreground',
      primary: 'bg-primary',
      success: 'bg-success',
      warning: 'bg-warning',
      error: 'bg-destructive',
      info: 'bg-info',
    },
    size: { small: 'size-2', medium: 'size-3', large: 'size-4' },
  },
  defaultVariants: { color: 'neutral', size: 'medium' },
})

export type StatusProps = VariantProps<typeof statusVariants> & {
  /** What the dot means, for screen readers, e.g. "Online". Leave it out when the text next to it says it. */
  label?: string
  /** A ring that spreads from the dot, for something happening now. It stops with reduced motion. */
  pulse?: boolean
  className?: string
}

/** A small dot with the state of something: online, live, failing. Colour alone is not enough: add text or a `label`. */
export function Status({ color, size, label, pulse = false, className }: StatusProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(statusVariants({ color, size }), className)}
    >
      {pulse && <span className="absolute inset-0 animate-ping rounded-full bg-inherit motion-reduce:hidden" />}
    </span>
  )
}
