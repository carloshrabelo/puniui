import { type KeyboardEvent, useState } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { MinusIcon, PlusIcon } from './icons'

export type NumberFieldProps = FieldOwnProps & {
  value: number | null
  onChange: (value: number | null) => void
  min?: number
  max?: number
  /** Added or removed by the buttons and the arrow keys. */
  step?: number
  /** Added or removed by PageUp/PageDown and Shift + arrows. */
  largeStep?: number
  placeholder?: string
  size?: 'small' | 'medium'
  disabled?: boolean
  decrementLabel?: string
  incrementLabel?: string
  id?: string
  className?: string
}

const decimals = (step: number) => (String(step).split('.')[1] ?? '').length

/**
 * A number with − and + buttons. Arrow keys change it by `step`, PageUp/PageDown by `largeStep`, Home/End go to the
 * limits. Typing is free; leaving the field puts the number back within `min` and `max`.
 */
export function NumberField({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  largeStep = step * 10,
  placeholder,
  size = 'medium',
  disabled,
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  id,
  className,
}: NumberFieldProps) {
  const [text, setText] = useState(value === null ? '' : String(value))
  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    if (Number(text.replace(',', '.')) !== value) setText(value === null ? '' : String(value))
  }

  const clamp = (n: number) => Math.min(max, Math.max(min, Number(n.toFixed(decimals(step)))))
  const set = (n: number | null) => {
    const next = n === null ? null : clamp(n)
    setText(next === null ? '' : String(next))
    onChange(next)
  }
  // From empty, the first step goes to `min` (or 0).
  const add = (amount: number) => set(value === null ? (Number.isFinite(min) ? min : 0) : value + amount)

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const amount = {
      ArrowUp: event.shiftKey ? largeStep : step,
      ArrowDown: -(event.shiftKey ? largeStep : step),
      PageUp: largeStep,
      PageDown: -largeStep,
    }[event.key]
    if (amount !== undefined) {
      event.preventDefault()
      add(amount)
    } else if (event.key === 'Home' && Number.isFinite(min)) {
      event.preventDefault()
      set(min)
    } else if (event.key === 'End' && Number.isFinite(max)) {
      event.preventDefault()
      set(max)
    }
  }

  const button = 'touch-target size-8 shrink-0'
  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      helperText={helperText}
      error={error}
      required={required}
      fullWidth={fullWidth}
      className={className}
    >
      {({ id: inputId, describedBy }) => (
        <div className={cn(inputBoxVariants({ size, error }), 'px-1')}>
          {/* Out of the tab order: the arrow keys do the same from the input. */}
          <IconButton
            label={decrementLabel}
            icon={<MinusIcon className="size-4" />}
            tabIndex={-1}
            disabled={disabled || (value !== null && value <= min)}
            onClick={() => add(-step)}
            className={button}
          />
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-valuenow={value ?? undefined}
            aria-valuemin={Number.isFinite(min) ? min : undefined}
            aria-valuemax={Number.isFinite(max) ? max : undefined}
            aria-describedby={describedBy}
            aria-invalid={error || undefined}
            autoComplete="off"
            required={required}
            disabled={disabled}
            placeholder={placeholder}
            value={text}
            onChange={(event) => {
              const typed = event.target.value
              if (!/^-?\d*[.,]?\d*$/.test(typed)) return
              setText(typed)
              const n = Number(typed.replace(',', '.'))
              if (typed === '') onChange(null)
              else if (typed !== '-' && Number.isFinite(n)) onChange(n)
            }}
            onBlur={() => set(text === '' || text === '-' ? null : Number(text.replace(',', '.')))}
            onKeyDown={onKeyDown}
            className={cn(bareInput, 'text-center tabular-nums')}
          />
          <IconButton
            label={incrementLabel}
            icon={<PlusIcon className="size-4" />}
            tabIndex={-1}
            disabled={disabled || (value !== null && value >= max)}
            onClick={() => add(step)}
            className={button}
          />
        </div>
      )}
    </Field>
  )
}
