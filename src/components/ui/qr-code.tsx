import { type ReactNode, useMemo } from 'react'
import { encodeQr, type QrErrorLevel } from '../../lib/qr'
import { cn } from '../../lib/utils'
import { Button } from './button'
import { ArrowClockwiseIcon, CheckCircleIcon } from './icons'
import { Spinner } from './spinner'

export type QrCodeProps = {
  /** The text or link to encode. */
  value: string
  /** Width and height in px, quiet zone included. */
  size?: number
  /** How much damage it survives: L 7%, M 15%, Q 25%, H 30%. Raise it (H) when an icon covers the middle. */
  errorLevel?: QrErrorLevel
  /** Colour of the dark modules: a CSS colour or a theme variable. Keep it dark on a light background. */
  color?: string
  /** Background colour. */
  bgColor?: string
  /** A picture in the middle, e.g. a logo (a URL). It covers about a fifth of the width; use `errorLevel="H"`. */
  icon?: string
  /** Size of the icon in px. */
  iconSize?: number
  /** `active` shows the code. `loading`, `expired` and `scanned` cover it, e.g. while a login code refreshes. */
  status?: 'active' | 'loading' | 'expired' | 'scanned'
  /** Called by the refresh button on an expired code. */
  onRefresh?: () => void
  /** Accessible name. By default it says the code holds `value`. */
  label?: string
  /** Texts of the overlays, for translation. */
  expiredText?: ReactNode
  refreshText?: string
  scannedText?: ReactNode
  loadingText?: string
  /** With a 2px frame, like a card. */
  bordered?: boolean
  className?: string
}

/** A QR Code drawn as SVG, in the theme's colours, with optional icon and status overlays. */
export function QrCode({
  value,
  size = 160,
  errorLevel = 'M',
  color = 'var(--foreground)',
  bgColor = 'var(--card)',
  icon,
  iconSize,
  status = 'active',
  onRefresh,
  label,
  expiredText = 'QR code expired',
  refreshText = 'Refresh',
  scannedText = 'Scanned',
  loadingText = 'Loading the QR code',
  bordered = true,
  className,
}: QrCodeProps) {
  const matrix = useMemo(() => encodeQr(value, errorLevel), [value, errorLevel])
  // The quiet zone around the code: 4 modules, as the standard asks, or 2 inside the padded frame.
  const quiet = bordered ? 2 : 4
  const count = matrix.length + quiet * 2
  // One path for all dark modules: smaller than a rect per module.
  const path = useMemo(() => {
    let d = ''
    matrix.forEach((row, y) => row.forEach((dark, x) => dark && (d += `M${x + quiet} ${y + quiet}h1v1h-1z`)))
    return d
  }, [matrix])
  const iconModules = icon ? ((iconSize ?? size * 0.22) / size) * count : 0
  const iconStart = (count - iconModules) / 2

  return (
    <div
      className={cn('relative inline-block shrink-0', bordered && 'overflow-hidden rounded-2xl border-2 border-border p-2', className)}
      style={{ background: bgColor }}
    >
      <svg
        role="img"
        aria-label={label ?? `QR code: ${value}`}
        width={size}
        height={size}
        viewBox={`0 0 ${count} ${count}`}
        shapeRendering="crispEdges"
        className={cn('block', status !== 'active' && 'opacity-15')}
      >
        <rect width={count} height={count} fill={bgColor} />
        <path d={path} fill={color} />
        {icon && (
          <>
            <rect x={iconStart - 0.5} y={iconStart - 0.5} width={iconModules + 1} height={iconModules + 1} rx={1} fill={bgColor} />
            <image href={icon} x={iconStart} y={iconStart} width={iconModules} height={iconModules} preserveAspectRatio="xMidYMid meet" />
          </>
        )}
      </svg>
      {status !== 'active' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-sm font-bold">
          {status === 'loading' && <Spinner label={loadingText} />}
          {status === 'expired' && (
            <>
              <span>{expiredText}</span>
              {onRefresh && (
                <Button size="small" variant="secondary" startIcon={<ArrowClockwiseIcon className="size-4" />} onClick={onRefresh}>
                  {refreshText}
                </Button>
              )}
            </>
          )}
          {status === 'scanned' && (
            <>
              <CheckCircleIcon className="size-8 text-success-ink" />
              <span>{scannedText}</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
