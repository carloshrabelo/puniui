import { cn } from '../../lib/utils'

/** Pulsing placeholder block. Give it the same size as the content it stands in for. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-neutral', className)} />
}
