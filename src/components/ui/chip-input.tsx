import { type ClipboardEvent, type KeyboardEvent, useState } from 'react'
import { cn } from '../../lib/utils'
import { Chip } from './chip'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'

export type ChipInputProps = FieldOwnProps & {
  value: readonly string[]
  onChange: (value: string[]) => void
  placeholder?: string
  /** Keys that turn the text into a chip, besides Enter. Pasted text is split on them too. */
  separators?: readonly string[]
  /** Return false to refuse a chip (e.g. not an email). */
  validate?: (chip: string) => boolean
  /** The same chip twice. */
  allowDuplicates?: boolean
  /** At most this many chips; the input hides when it is reached. */
  max?: number
  /** Background and text classes of the chips. */
  colorClassName?: string
  size?: 'small' | 'medium'
  disabled?: boolean
  name?: string
  id?: string
  className?: string
}

/**
 * An editable list of chips in a field: type and press Enter (or a separator such as a comma) to add one, Backspace in
 * the empty input removes the last, and each chip has an ✕. Text left in the input becomes a chip when the field loses
 * the focus.
 */
export function ChipInput({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  placeholder,
  separators = [','],
  validate,
  allowDuplicates = false,
  max,
  colorClassName,
  size = 'medium',
  disabled,
  name,
  id,
  className,
}: ChipInputProps) {
  const [text, setText] = useState('')
  const full = max !== undefined && value.length >= max

  const add = (raw: readonly string[]) => {
    const next = [...value]
    for (const piece of raw) {
      const chip = piece.trim()
      if (!chip || (max !== undefined && next.length >= max)) continue
      if (!allowDuplicates && next.includes(chip)) continue
      if (validate && !validate(chip)) continue
      next.push(chip)
    }
    if (next.length !== value.length) onChange(next)
  }
  const split = (raw: string) => {
    let pieces = [raw]
    for (const separator of separators) pieces = pieces.flatMap((piece) => piece.split(separator))
    return pieces
  }
  const commit = () => {
    if (!text.trim()) return
    add([text])
    setText('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter' || separators.includes(event.key)) {
      if (event.key === 'Enter' && !text.trim()) return
      event.preventDefault()
      commit()
    } else if (event.key === 'Backspace' && text === '' && value.length > 0) {
      event.preventDefault()
      onChange(value.slice(0, -1))
    }
  }
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text')
    const pieces = split(pasted)
    if (pieces.length < 2) return
    event.preventDefault()
    add(pieces)
  }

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
        <div
          className={cn(inputBoxVariants({ size, error }), 'flex-wrap gap-1.5 py-1', disabled && 'cursor-not-allowed opacity-60')}
          onMouseDown={(event) => {
            // A click on the box (not on a chip) puts the focus in the input.
            if (event.target === event.currentTarget) {
              event.preventDefault()
              document.getElementById(inputId)?.focus()
            }
          }}
        >
          <ul className="contents m-0 list-none p-0">
            {value.map((chip, index) => (
              <li key={`${chip}-${index}`} className="contents">
                <Chip
                  size="small"
                  colorClassName={colorClassName}
                  onClose={disabled ? undefined : () => onChange(value.filter((_, at) => at !== index))}
                >
                  {chip}
                </Chip>
              </li>
            ))}
          </ul>
          {!full && (
            <input
              id={inputId}
              type="text"
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              enterKeyHint="enter"
              autoComplete="off"
              disabled={disabled}
              placeholder={value.length === 0 ? placeholder : undefined}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onBlur={commit}
              className={cn(bareInput, 'min-w-24 py-1.5')}
            />
          )}
          {name !== undefined && value.map((chip, index) => <input key={`${chip}-${index}`} type="hidden" name={name} value={chip} />)}
        </div>
      )}
    </Field>
  )
}
