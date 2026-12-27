import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { Field, type FieldOwnProps, inputBoxVariants } from './field'

type Rgba = { r: number; g: number; b: number; a: number }
type Hsva = { h: number; s: number; v: number; a: number }

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Reads `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. Returns null when it is not a hex colour. */
export function parseHex(text: string): Rgba | null {
  let hex = text.trim().replace(/^#/, '').toLowerCase()
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(hex)) return null
  if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('')
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: hex.length === 8 ? Math.round((n(6) / 255) * 100) / 100 : 1 }
}

/** `#rrggbb`, or `#rrggbbaa` when the colour is not opaque. */
export function toHex({ r, g, b, a }: Rgba): string {
  const two = (n: number) =>
    Math.round(clamp(n, 0, 255))
      .toString(16)
      .padStart(2, '0')
  return `#${two(r)}${two(g)}${two(b)}${a < 1 ? two(a * 255) : ''}`
}

function rgbToHsv({ r, g, b, a }: Rgba): Hsva {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255]
  const max = Math.max(rn, gn, bn)
  const d = max - Math.min(rn, gn, bn)
  const h = d === 0 ? 0 : max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : (d / max) * 100, v: max * 100, a }
}

function hsvToRgb({ h, s, v, a }: Hsva): Rgba {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))) * 255
  }
  return { r: Math.round(f(5)), g: Math.round(f(3)), b: Math.round(f(1)), a }
}

const hsvToHex = (hsva: Hsva) => toHex(hsvToRgb(hsva))
const fromHex = (hex: string): Hsva => rgbToHsv(parseHex(hex) ?? { r: 0, g: 0, b: 0, a: 1 })

/** The checkerboard under transparent colours. */
const checker =
  'bg-[conic-gradient(#d4d4d4_25%,#fff_0_50%,#d4d4d4_0_75%,#fff_0)] bg-[length:12px_12px] dark:bg-[conic-gradient(#444_25%,#666_0_50%,#444_0_75%,#666_0)]'

const rangeInput =
  'h-3 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.4)] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.4)]'

const smallBox = 'flex h-9 items-center rounded-xl border-2 border-input bg-card px-2 text-sm focus-within:border-primary'

export type ColorPanelProps = {
  /** Hex colour: `#rrggbb`, or `#rrggbbaa` with `alpha`. */
  value: string
  onChange: (value: string) => void
  /** Adds an opacity slider and keeps the alpha in the value. */
  alpha?: boolean
  /** Colours offered as swatches under the picker. */
  presets?: readonly string[]
  presetsLabel?: string
  disabled?: boolean
  className?: string
}

/**
 * The picker itself: a saturation and brightness area, a hue slider, an optional opacity slider, hex and RGB inputs and
 * preset swatches. The area is a slider for the keyboard: ← → change saturation, ↑ ↓ brightness, with Shift in steps
 * of 10.
 */
export function ColorPanel({ value, onChange, alpha = false, presets, presetsLabel = 'Presets', disabled, className }: ColorPanelProps) {
  const [hsva, setHsva] = useState(() => fromHex(value))
  // A new value from outside: follow it, but keep the hue when the colour is grey (any hue gives the same hex).
  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    if (value.toLowerCase() !== hsvToHex(hsva)) {
      const next = fromHex(value)
      setHsva(next.s === 0 || next.v === 0 ? { ...next, h: hsva.h } : next)
    }
  }
  const areaRef = useRef<HTMLDivElement>(null)

  const update = (next: Hsva) => {
    const withAlpha = alpha ? next : { ...next, a: 1 }
    setHsva(withAlpha)
    const hex = hsvToHex(withAlpha)
    setShownValue(hex)
    onChange(hex)
  }

  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = areaRef.current?.getBoundingClientRect()
    if (!box) return
    update({
      ...hsva,
      s: clamp(((event.clientX - box.left) / box.width) * 100, 0, 100),
      v: clamp(100 - ((event.clientY - box.top) / box.height) * 100, 0, 100),
    })
  }

  const onAreaKey = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 1
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    update({ ...hsva, s: clamp(hsva.s + move[0], 0, 100), v: clamp(hsva.v + move[1], 0, 100) })
  }

  const rgba = hsvToRgb(hsva)
  const hex = hsvToHex(hsva)
  const hueColor = `hsl(${hsva.h} 100% 50%)`
  const opaque = toHex({ ...rgba, a: 1 })

  return (
    <div className={cn('flex w-72 max-w-full flex-col gap-3', disabled && 'pointer-events-none opacity-60', className)}>
      <div
        ref={areaRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.s)}
        aria-valuetext={`Saturation ${Math.round(hsva.s)}%, brightness ${Math.round(hsva.v)}%`}
        aria-disabled={disabled || undefined}
        onKeyDown={onAreaKey}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          event.currentTarget.focus()
          fromPointer(event)
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && fromPointer(event)}
        className="relative h-40 w-full cursor-crosshair touch-none rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hueColor})` }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
          style={{ left: `${hsva.s}%`, top: `${100 - hsva.v}%`, background: opaque }}
        />
      </div>

      <div className="flex items-center gap-3">
        <span aria-hidden="true" className={cn('relative size-9 shrink-0 overflow-hidden rounded-xl border-2 border-border', checker)}>
          <span className="absolute inset-0" style={{ background: hex }} />
        </span>
        <div className="flex flex-1 flex-col gap-2.5">
          <input
            type="range"
            aria-label="Hue"
            min={0}
            max={359}
            value={Math.round(hsva.h)}
            disabled={disabled}
            onChange={(event) => update({ ...hsva, h: Number(event.target.value) })}
            className={rangeInput}
            style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
          />
          {alpha && (
            <div className={cn('rounded-full', checker)}>
              <input
                type="range"
                aria-label="Opacity"
                min={0}
                max={100}
                value={Math.round(hsva.a * 100)}
                aria-valuetext={`${Math.round(hsva.a * 100)}%`}
                disabled={disabled}
                onChange={(event) => update({ ...hsva, a: Number(event.target.value) / 100 })}
                className={cn(rangeInput, 'block')}
                style={{ background: `linear-gradient(to right, transparent, ${opaque})` }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-1.5">
        <HexInput value={hex} alpha={alpha} disabled={disabled} onCommit={(next) => update(fromHex(next))} />
        {(['r', 'g', 'b'] as const).map((channel) => (
          <label key={channel} className={cn(smallBox, 'w-14 shrink-0 gap-1 px-1.5')}>
            <span className="text-xs font-bold text-muted-foreground uppercase">{channel}</span>
            <input
              type="number"
              min={0}
              max={255}
              aria-label={{ r: 'Red', g: 'Green', b: 'Blue' }[channel]}
              value={rgba[channel]}
              disabled={disabled}
              onChange={(event) => {
                const n = Number(event.target.value)
                if (Number.isNaN(n)) return
                update(rgbToHsv({ ...rgba, [channel]: clamp(n, 0, 255) }))
              }}
              className="w-full min-w-0 [appearance:textfield] bg-transparent tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </label>
        ))}
      </div>

      {presets && presets.length > 0 && (
        <div role="group" aria-label={presetsLabel} className="flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const selected = preset.toLowerCase() === hex
            return (
              <button
                key={preset}
                type="button"
                aria-label={preset}
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => update(fromHex(preset))}
                className={cn(
                  'relative size-6 cursor-pointer overflow-hidden rounded-lg border-2 border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  checker,
                  selected && 'ring-2 ring-primary ring-offset-2 ring-offset-popover',
                )}
              >
                <span className="absolute inset-0" style={{ background: preset }} />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** The hex text input: it takes what is typed, and applies it on Enter or when it loses focus if it is a colour. */
function HexInput({
  value,
  alpha,
  disabled,
  onCommit,
}: {
  value: string
  alpha: boolean
  disabled?: boolean
  onCommit: (hex: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft === null) return
    const parsed = parseHex(draft)
    setDraft(null)
    if (parsed) onCommit(toHex(alpha ? parsed : { ...parsed, a: 1 }))
  }
  return (
    <label className={cn(smallBox, 'min-w-0 flex-1 gap-1')}>
      <span className="text-xs font-bold text-muted-foreground">HEX</span>
      <input
        value={draft ?? value.replace('#', '').toUpperCase()}
        aria-label="Hex"
        spellCheck={false}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === 'Enter' && commit()}
        className="w-full min-w-0 bg-transparent font-mono text-xs uppercase outline-none"
      />
    </label>
  )
}

export type ColorPickerProps = FieldOwnProps &
  Omit<ColorPanelProps, 'className'> & {
    label: string
    /** Shows the colour's hex next to the swatch. */
    showText?: boolean
    /** Submits the value with a form, in a hidden input. */
    name?: string
    size?: 'small' | 'medium'
    className?: string
  }

/** A swatch in a field that opens the ColorPanel in a popover. Esc or a press outside closes it. */
export function ColorPicker({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  alpha,
  presets,
  presetsLabel,
  disabled,
  showText = true,
  name,
  size = 'medium',
  className,
}: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    // On the document, so Esc also works after a click on the popover's padding left the focus on the page.
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      helperText={helperText}
      error={error}
      required={required}
      fullWidth={fullWidth}
      className={cn(!fullWidth && 'w-auto', className)}
    >
      {({ id, labelId, describedBy }) => (
        <div ref={rootRef} className="relative">
          <button
            ref={buttonRef}
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={`${labelId} ${id}`}
            aria-describedby={describedBy}
            aria-invalid={error || undefined}
            onClick={() => setOpen((current) => !current)}
            className={cn(
              inputBoxVariants({ size, error }),
              'w-auto cursor-pointer pr-3 outline-none disabled:cursor-not-allowed disabled:opacity-60',
              open && !error && 'border-primary',
            )}
          >
            <span aria-hidden="true" className={cn('relative size-6 shrink-0 overflow-hidden rounded-lg border-2 border-border', checker)}>
              <span className="absolute inset-0" style={{ background: value }} />
            </span>
            {showText ? <span className="font-mono text-sm uppercase">{value}</span> : <span className="sr-only">{value}</span>}
          </button>
          {name && <input type="hidden" name={name} value={value} />}
          {open && (
            <div
              role="dialog"
              aria-label={label}
              className="absolute top-full left-0 z-30 mt-2 max-w-[calc(100vw-1rem)] rounded-2xl border-2 border-b-4 border-border bg-popover p-3 text-popover-foreground shadow-md"
            >
              <ColorPanel value={value} onChange={onChange} alpha={alpha} presets={presets} presetsLabel={presetsLabel} />
            </div>
          )}
        </div>
      )}
    </Field>
  )
}
