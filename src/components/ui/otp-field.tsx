import { type ClipboardEvent, type KeyboardEvent, type ReactNode, useId, useRef } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'

export type OtpFieldProps = {
  /** Name of the code, shown above the boxes, e.g. "Verification code". */
  label: ReactNode
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean
  /** Number of characters. */
  length?: number
  /** Digits only (default, with the numeric keyboard), or letters and digits. */
  mode?: 'numeric' | 'alphanumeric'
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Called once every box is filled. */
  onComplete?: (value: string) => void
  /** Shows dots instead of the characters. */
  mask?: boolean
  helperText?: ReactNode
  error?: boolean
  disabled?: boolean
  autoFocus?: boolean
  size?: 'small' | 'medium'
  /** Name of a hidden input with the whole code, for forms. */
  name?: string
  /** Accessible name of each box, for translation. */
  getInputLabel?: (index: number, length: number) => string
  className?: string
}

const sizes = { small: 'size-9 text-base', medium: 'size-12 text-xl' }

/**
 * One-time code input: a box per character. Typing moves to the next box, Backspace goes back, ←/→ move, and pasting
 * (or the code the phone suggests) fills every box at once.
 */
export function OtpField({
  label,
  hideLabel = false,
  length = 6,
  mode = 'numeric',
  value: controlled,
  defaultValue = '',
  onChange,
  onComplete,
  mask = false,
  helperText,
  error = false,
  disabled = false,
  autoFocus = false,
  size = 'medium',
  name,
  getInputLabel = (index, total) => `Character ${index + 1} of ${total}`,
  className,
}: OtpFieldProps) {
  const [code, setCode] = useControllableState({ value: controlled, defaultValue })
  const value = code.slice(0, length)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  // The latest code, also between a change and its re-render (moving the focus runs the boxes' onFocus in between).
  const latest = useRef(value)
  latest.current = value
  const id = useId()
  const allowed = mode === 'numeric' ? /[0-9]/ : /[0-9a-z]/i
  const clean = (text: string) =>
    text
      .split('')
      .filter((char) => allowed.test(char))
      .join('')

  const commit = (next: string) => {
    next = next.slice(0, length)
    latest.current = next
    setCode(next)
    onChange?.(next)
    if (next.length === length && value.length !== length) onComplete?.(next)
  }
  const focus = (index: number) => {
    const input = inputs.current[Math.max(0, Math.min(length - 1, index))]
    input?.focus()
    input?.select()
  }
  // Writes `text` from box `index` on, e.g. a pasted code; the boxes after it shift with it.
  const write = (index: number, text: string) => {
    const chars = clean(text)
    if (!chars) return
    const start = Math.min(index, value.length)
    const next = (value.slice(0, start) + chars + value.slice(start + chars.length)).slice(0, length)
    commit(next)
    focus(start + chars.length)
  }

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    const key = event.key
    if (key === 'Backspace') {
      event.preventDefault()
      if (value[index] !== undefined) commit(value.slice(0, index) + value.slice(index + 1))
      else if (index > 0) {
        commit(value.slice(0, index - 1) + value.slice(index))
        focus(index - 1)
      }
    } else if (key === 'Delete') {
      event.preventDefault()
      commit(value.slice(0, index) + value.slice(index + 1))
    } else if (key === 'ArrowLeft') {
      event.preventDefault()
      focus(index - 1)
    } else if (key === 'ArrowRight') {
      event.preventDefault()
      focus(Math.min(index + 1, value.length))
    } else if (key === 'Home') {
      event.preventDefault()
      focus(0)
    } else if (key === 'End') {
      event.preventDefault()
      focus(value.length)
    }
  }

  const labelId = `${id}-label`
  const helperId = `${id}-helper`
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span id={labelId} className={cn('text-sm font-bold', hideLabel && 'sr-only')}>
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={helperText ? helperId : undefined}
        className="flex max-w-full gap-1.5 sm:gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element
            }}
            // Every box takes the whole code from the phone's suggestion; only the first one asks for it.
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            inputMode={mode === 'numeric' ? 'numeric' : 'text'}
            pattern={mode === 'numeric' ? '[0-9]*' : undefined}
            type={mask ? 'password' : 'text'}
            autoCapitalize="characters"
            spellCheck={false}
            aria-label={getInputLabel(index, length)}
            aria-invalid={error || undefined}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            value={value[index] ?? ''}
            // A box after the first empty one sends the focus back to it, so the code is always written in order.
            onFocus={(event) => (index > latest.current.length ? focus(latest.current.length) : event.currentTarget.select())}
            onChange={(event) => {
              const text = event.currentTarget.value
              // The new character is the one that is not the old one (the box may already hold a character).
              const typed = text.length > 1 && value[index] !== undefined ? text.replace(value[index], '') : text
              write(index, typed)
            }}
            onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
              event.preventDefault()
              write(index, event.clipboardData.getData('text'))
            }}
            onKeyDown={onKeyDown(index)}
            className={cn(
              'min-w-0 rounded-xl border-2 border-b-4 bg-card text-center font-extrabold text-card-foreground tabular-nums uppercase caret-primary transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-60',
              sizes[size],
              error
                ? 'border-destructive'
                : 'border-input focus:border-primary hover:border-muted-foreground/40 focus:hover:border-primary',
            )}
          />
        ))}
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      {helperText && (
        <p id={helperId} className={cn('m-0 text-xs', error ? 'font-bold text-destructive-ink' : 'text-muted-foreground')}>
          {helperText}
        </p>
      )}
    </div>
  )
}
