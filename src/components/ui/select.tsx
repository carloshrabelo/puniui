import type { ReactNode, SelectHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { CaretDownIcon } from './icons'

export type SelectOption<T extends string> = { value: T; label: string; disabled?: boolean }

export type SelectProps<T extends string> = FieldOwnProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'children' | 'multiple'> & {
    options: readonly SelectOption<T>[]
    /** `''` shows the placeholder. */
    value: T | ''
    onChange: (value: T) => void
    /** Text shown while nothing is chosen. It cannot be chosen back. */
    placeholder?: string
    size?: 'small' | 'medium'
    startAdornment?: ReactNode
  }

/**
 * A native `<select>` in the text field box: the phone shows its own picker, and the keyboard works as everywhere
 * else. For a long list to search in, use Autocomplete.
 */
export function Select<T extends string>({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  options,
  value,
  onChange,
  placeholder,
  size = 'medium',
  startAdornment,
  className,
  id,
  ...props
}: SelectProps<T>) {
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
      {({ id: selectId, describedBy }) => (
        <div className={inputBoxVariants({ size, error })}>
          {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
          <select
            {...props}
            id={selectId}
            required={required}
            aria-invalid={error || undefined}
            aria-describedby={describedBy}
            value={value}
            onChange={(event) => onChange(event.target.value as T)}
            className={cn(bareInput, 'cursor-pointer appearance-none pr-7', value === '' && 'text-muted-foreground')}
          >
            {placeholder !== undefined && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled} className="text-foreground">
                {option.label}
              </option>
            ))}
          </select>
          <CaretDownIcon className="pointer-events-none absolute right-3 size-4 text-muted-foreground" />
        </div>
      )}
    </Field>
  )
}
