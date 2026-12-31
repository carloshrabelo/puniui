import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useHotkey } from '../../hooks/use-hotkey'
import { cn } from '../../lib/utils'
import { Portal, topLayerPopover, topLayerReset, useTopLayer } from './portal'
import { usePresence } from '../../hooks/use-presence'

export type SnackbarCloseReason = 'timeout' | 'escapeKeyDown'

export type SnackbarOrigin = { vertical: 'top' | 'bottom'; horizontal: 'left' | 'center' | 'right' }

export type SnackbarProps = {
  open: boolean
  /** Asked to close: after `autoHideDuration`, or on Esc. Set `open` to false to close. */
  onClose?: (reason: SnackbarCloseReason) => void
  message?: ReactNode
  /** Elements on the right, e.g. an "Undo" button. */
  action?: ReactNode
  /** Closes after this many ms (5000 by default); `null` keeps it open. The timer pauses while hovered or focused. */
  autoHideDuration?: number | null
  /** Corner of the screen. Bottom center by default. */
  anchorOrigin?: SnackbarOrigin
  /** Replaces the default dark surface, e.g. an Alert with `variant="filled"`. */
  children?: ReactNode
  className?: string
}

const position = {
  top: 'top-[calc(1rem+env(safe-area-inset-top))]',
  bottom: 'bottom-[calc(1rem+env(safe-area-inset-bottom))]',
  left: 'left-4',
  center: 'left-1/2 -translate-x-1/2',
  right: 'right-4',
}

/**
 * A brief message about something that just happened ("Event saved"), at the edge of the screen, that goes away by
 * itself. Screen readers announce it politely. Show one at a time; keep it in the tree and toggle `open`.
 */
export function Snackbar({
  open,
  onClose,
  message,
  action,
  autoHideDuration = 5000,
  anchorOrigin = { vertical: 'bottom', horizontal: 'center' },
  children,
  className,
}: SnackbarProps) {
  const { mounted, shown } = usePresence(open, 200)
  const [paused, setPaused] = useState(false)
  // Always the latest onClose, without restarting the timer.
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open || paused || autoHideDuration === null) return
    const timer = window.setTimeout(() => onCloseRef.current?.('timeout'), autoHideDuration)
    return () => window.clearTimeout(timer)
  }, [open, paused, autoHideDuration])

  useHotkey('escape', () => onCloseRef.current?.('escapeKeyDown'), { enabled: open, enableInFields: true, preventDefault: false })

  const layerRef = useRef<HTMLDivElement>(null)
  useTopLayer(layerRef, mounted)

  const top = anchorOrigin.vertical === 'top'
  return (
    <Portal>
      {/* The live region stays in the page, so the message is announced when it appears. */}
      <div role="status" aria-live="polite">
        {mounted && (
          // In the top layer, so it shows above an open modal too.
          <div
            ref={layerRef}
            popover={topLayerPopover}
            className={cn(
              'pointer-events-none fixed z-50',
              topLayerReset,
              position[anchorOrigin.vertical],
              position[anchorOrigin.horizontal],
            )}
          >
            <div
              onPointerEnter={() => setPaused(true)}
              onPointerLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              className={cn(
                'pointer-events-auto w-max max-w-[calc(100vw-2rem)] transition duration-200 ease-out motion-reduce:transition-none sm:max-w-md',
                shown ? 'translate-y-0 scale-100 opacity-100' : cn('scale-95 opacity-0', top ? '-translate-y-2' : 'translate-y-2'),
                className,
              )}
            >
              {children ?? (
                <div className="flex items-center gap-3 rounded-2xl bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-md [--ring:var(--background)]">
                  <div className="min-w-0 flex-1">{message}</div>
                  {action && <div className="-my-1 -mr-2 flex shrink-0 items-center gap-1">{action}</div>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Portal>
  )
}
