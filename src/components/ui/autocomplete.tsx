import { type KeyboardEvent, type ReactNode, useId, useState } from 'react'
import { matchRanges } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { CheckIcon, XIcon } from './icons'

/** Default filter: the options with every word of the text (ignoring case and accents, one typo in longer words). */
export const filterOptions = (options: readonly string[], text: string) =>
  text.trim() ? options.filter((option) => matchRanges(option, text).length > 0) : [...options]

export type AutocompleteProps = FieldOwnProps & {
  options: readonly string[]
  value: string | null
  onChange: (value: string | null) => void
  /** Any text is a value, not only the options (e.g. a new venue). */
  freeSolo?: boolean
  placeholder?: string
  /** Shown when no option matches. */
  noOptionsText?: string
  /** Accessible name of the clear button. */
  clearText?: string
  filter?: (options: readonly string[], text: string) => string[]
  size?: 'small' | 'medium'
  startAdornment?: ReactNode
  disabled?: boolean
  id?: string
  className?: string
}

/**
 * A text input that suggests options as you type, with the matching parts highlighted. ↑/↓ move, Enter picks, Esc
 * closes. Without `freeSolo`, leaving the field without picking puts back the chosen value.
 */
export function Autocomplete({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  options,
  value,
  onChange,
  freeSolo = false,
  placeholder,
  noOptionsText = 'No options',
  clearText = 'Clear',
  filter = filterOptions,
  size = 'medium',
  startAdornment,
  disabled,
  id,
  className,
}: AutocompleteProps) {
  const [text, setText] = useState(value ?? '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()

  // The value changed from outside: show it.
  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    setText(value ?? '')
  }

  // Right after picking, the text is the value: list everything again instead of only that option.
  const query = text === value ? '' : text
  const matches = filter(options, query)

  const pick = (option: string) => {
    onChange(option)
    setText(option)
    setActive(-1)
    setOpen(false)
  }
  const type = (next: string) => {
    setText(next)
    setActive(-1)
    setOpen(true)
    if (freeSolo || next === '') onChange(next === '' ? null : next)
  }
  const leave = () => {
    setOpen(false)
    if (!freeSolo) setText(value ?? '')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    const count = matches.length
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (!count) return
      const next = event.key === 'ArrowDown' ? (active + 1) % count : (active - 1 + count) % count
      setActive(next)
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && open && active >= 0 && matches[active] !== undefined) {
      event.preventDefault()
      pick(matches[active])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const listed = open && !disabled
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
        <div className="relative">
          <div className={inputBoxVariants({ size, error })}>
            {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
            <input
              id={inputId}
              role="combobox"
              aria-expanded={listed && matches.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={listed && active >= 0 ? `${listId}-${active}` : undefined}
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              autoComplete="off"
              required={required}
              disabled={disabled}
              placeholder={placeholder}
              value={text}
              onChange={(event) => type(event.target.value)}
              onKeyDown={onKeyDown}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onBlur={leave}
              className={bareInput}
            />
            {text && !disabled && (
              <IconButton
                label={clearText}
                size="small"
                edge="end"
                icon={<XIcon className="size-4" />}
                tabIndex={-1}
                // Keeps the focus in the input.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  type('')
                  onChange(null)
                }}
                className="size-8"
              />
            )}
          </div>
          {listed && (
            <ul
              id={listId}
              role="listbox"
              aria-label={typeof label === 'string' ? label : undefined}
              hidden={matches.length === 0 && !query}
              className="absolute top-full left-0 z-30 m-0 mt-1 max-h-72 w-full list-none overflow-y-auto rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {matches.length === 0 ? (
                <li className="px-2 py-1.5 text-sm text-muted-foreground">{noOptionsText}</li>
              ) : (
                matches.map((option, index) => (
                  <li
                    key={option}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    // mousedown would take the focus from the input and close the list before the click.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => pick(option)}
                    onMouseEnter={() => setActive(index)}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm aria-selected:bg-accent',
                      option === value && 'font-bold text-primary-ink',
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <Highlight text={option} query={query} />
                    </span>
                    {option === value && <CheckIcon className="size-4 shrink-0" />}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </Field>
  )
}
