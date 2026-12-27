import { cva } from 'class-variance-authority'
import { type InputHTMLAttributes, type ReactNode, useId } from 'react'
import { cn } from '../../lib/utils'
import { colorVars } from './button'
import { type ControlColor, type ControlSize, controlLabel } from './checkbox'

const ring = cva('relative inline-flex shrink-0 items-center justify-center', {
  variants: {
    size: { small: 'size-5 [--dot:--spacing(2)]', medium: 'size-6 [--dot:--spacing(2.5)]', large: 'size-7 [--dot:--spacing(3)]' },
    color: colorVars,
  },
  defaultVariants: { size: 'medium', color: 'primary' },
})

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color'> & {
  label?: ReactNode
  color?: ControlColor
  size?: ControlSize
}

/** A native radio button in the theme: a ring that takes the colour, with a dot when checked. */
export function Radio({ label, color, size, className, ...props }: RadioProps) {
  const control = (
    <span className={cn(ring({ size, color }), label === undefined && className)}>
      <input
        type="radio"
        className={cn(
          'peer size-full cursor-pointer appearance-none rounded-full border-2 border-input bg-card transition-colors hover:border-muted-foreground/50 disabled:cursor-not-allowed',
          'checked:border-[color:var(--btn)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
        {...props}
      />
      <span className="pointer-events-none absolute size-(--dot) scale-0 rounded-full bg-[color:var(--btn)] transition-transform peer-checked:scale-100" />
    </span>
  )
  // Without a label, an invisible 40px hit area around the small box (the label element passes the tap to the input).
  if (label === undefined) return <label className="touch-target inline-flex align-middle">{control}</label>
  return (
    <label className={cn(controlLabel, className)}>
      {control}
      {label}
    </label>
  )
}

export type RadioOption<T extends string> = { value: T; label: ReactNode; disabled?: boolean }

export type RadioGroupProps<T extends string> = {
  /** Name of the group, shown as the legend. */
  label: ReactNode
  hideLabel?: boolean
  options: readonly RadioOption<T>[]
  value: T | null
  onChange: (value: T) => void
  /** Form field name. Generated when left out. */
  name?: string
  /** Options side by side instead of one per line. */
  row?: boolean
  helperText?: ReactNode
  error?: boolean
  required?: boolean
  disabled?: boolean
  color?: ControlColor
  size?: ControlSize
  className?: string
}

/** One choice among a few visible options. Arrow keys move between them, as with any native radio group. */
export function RadioGroup<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
  name,
  row = false,
  helperText,
  error = false,
  required,
  disabled,
  color,
  size,
  className,
}: RadioGroupProps<T>) {
  const autoName = useId()
  const helperId = `${autoName}-helper`
  return (
    // role="radiogroup" (not the fieldset's implicit group) is what allows aria-required and aria-invalid.
    <fieldset
      role="radiogroup"
      disabled={disabled}
      aria-describedby={helperText ? helperId : undefined}
      aria-invalid={error || undefined}
      aria-required={required || undefined}
      className={cn('m-0 min-w-0 border-0 p-0', className)}
    >
      <legend className={cn('mb-1 p-0 text-sm font-bold', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-destructive-ink">
            *
          </span>
        )}
      </legend>
      <div className={cn('flex', row ? 'flex-row flex-wrap gap-x-6' : 'flex-col')}>
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name ?? autoName}
            value={option.value}
            label={option.label}
            checked={value === option.value}
            disabled={option.disabled}
            required={required}
            onChange={() => onChange(option.value)}
            color={error ? 'error' : color}
            size={size}
          />
        ))}
      </div>
      {helperText && (
        <p id={helperId} className={cn('m-0 text-xs', error ? 'font-bold text-destructive-ink' : 'text-muted-foreground')}>
          {helperText}
        </p>
      )}
    </fieldset>
  )
}
