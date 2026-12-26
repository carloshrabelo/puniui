import { type KeyboardEvent, type ReactNode, useId, useState } from 'react'
import { matchRanges } from '../../lib/match-ranges'
import { IconButton } from './button'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { XIcon } from './icons'
import { MenuItem, MenuList } from './menu-list'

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
            <MenuList id={listId} aria-label={typeof label === 'string' ? label : undefined} hidden={matches.length === 0 && !query}>
              {matches.length === 0 ? (
                <li className="px-2 py-1.5 text-sm text-muted-foreground">{noOptionsText}</li>
              ) : (
                matches.map((option, index) => (
                  <MenuItem
                    key={option}
                    id={`${listId}-${index}`}
                    active={index === active}
                    chosen={option === value}
                    onSelect={() => pick(option)}
                    onMouseEnter={() => setActive(index)}
                  >
                    <Highlight text={option} query={query} />
                  </MenuItem>
                ))
              )}
            </MenuList>
          )}
        </div>
      )}
    </Field>
  )
}
