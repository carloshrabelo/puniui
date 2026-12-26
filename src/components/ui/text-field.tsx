import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'

type Shared = FieldOwnProps & {
  size?: 'small' | 'medium'
  /** Element before the text, such as an icon or a unit. */
  startAdornment?: ReactNode
  /** Element after the text, such as a unit or an icon button. */
  endAdornment?: ReactNode
  /** Classes of the outer element (label, box and helper text). */
  className?: string
  /** Classes of the box around the input. */
  inputClassName?: string
}

type SingleLine = Shared & Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'className'> & { multiline?: false }
type MultiLine = Shared &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'className'> & {
    /** A `<textarea>` that the user can resize vertically. */
    multiline: true
    rows?: number
  }

export type TextFieldProps = SingleLine | MultiLine

type Native<T> = Omit<T, keyof Shared | 'id'>
const withoutMultiline = <T extends { multiline?: boolean }>({ multiline: _, ...props }: T) => props

/** Text input with a label, adornments and helper text. With `multiline`, a textarea. */
export function TextField(props: TextFieldProps) {
  const {
    label,
    hideLabel,
    helperText,
    error = false,
    required,
    fullWidth,
    size = 'medium',
    startAdornment,
    endAdornment,
    className,
    inputClassName,
    id,
    ...rest
  } = props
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
      {({ id: inputId, describedBy }) => {
        const common = {
          id: inputId,
          required,
          'aria-invalid': error || undefined,
          'aria-describedby': cn(describedBy, rest['aria-describedby']) || undefined,
        }
        return (
          <div className={cn(inputBoxVariants({ size, error }), rest.multiline && 'items-start', inputClassName)}>
            {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
            {rest.multiline ? (
              <textarea
                rows={3}
                {...withoutMultiline(rest as Native<MultiLine>)}
                {...common}
                className={cn(bareInput, 'min-h-16 resize-y')}
              />
            ) : (
              <input {...withoutMultiline(rest as Native<SingleLine>)} {...common} className={bareInput} />
            )}
            {endAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{endAdornment}</span>}
          </div>
        )
      }}
    </Field>
  )
}
