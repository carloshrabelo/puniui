import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { usePresence } from '../../hooks/use-presence'

export type BackdropProps = {
  open: boolean
  onClick?: () => void
  /** Transparent: it still blocks clicks, without dimming. */
  invisible?: boolean
  /** Shown in the middle, e.g. a spinner. */
  children?: ReactNode
  className?: string
}

/**
 * Dims the screen behind something and blocks clicks on it. It does not trap the focus or hide the page from screen
 * readers: for that, use a Modal or Dialog. Fades in and out.
 */
export function Backdrop({ open, onClick, invisible = false, children, className }: BackdropProps) {
  const { mounted, shown } = usePresence(open, 200)
  if (!mounted) return null
  return (
    <div
      onClick={onClick}
      className={cn(
        'fixed inset-0 z-40 flex items-center justify-center transition-opacity duration-200 motion-reduce:transition-none',
        !invisible && 'bg-black/50',
        shown ? 'opacity-100' : 'opacity-0',
        className,
      )}
    >
      {children}
    </div>
  )
}
