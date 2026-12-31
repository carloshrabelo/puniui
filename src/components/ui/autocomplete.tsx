import { type KeyboardEvent, type ReactNode, useId, useState } from 'react'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { Chip } from './chip'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { XIcon } from './icons'
import { MenuItem, MenuList, MenuListEmpty, MenuListStatus } from './menu-list'

/** Default filter: the options with every word of the text (ignoring case and accents, one typo in longer words). */
export const filterOptions = (options: readonly string[], text: string) =>
  text.trim() ? options.filter((option) => matchesAll(option, text)) : [...options]

type AutocompleteBaseProps = FieldOwnProps & {
  options: readonly string[]
  /** Any text is a value, not only the options (e.g. a new venue). */
  freeSolo?: boolean
  placeholder?: string
  /** Shown when no option matches. */
  noOptionsText?: string
  /** Accessible name of the clear button. */
  clearLabel?: string
  filter?: (options: readonly string[], text: string) => string[]
  size?: 'small' | 'medium'
  startAdornment?: ReactNode
  disabled?: boolean
  id?: string
  className?: string
}

export type SingleAutocompleteProps = AutocompleteBaseProps & {
  multiple?: false
  value: string | null
  onChange: (value: string | null) => void
}

export type MultipleAutocompleteProps = AutocompleteBaseProps & {
  /** Several values, shown as tags before the text. With `freeSolo`, Enter turns the text into a new tag. */
  multiple: true
  value: readonly string[]
  onChange: (value: string[]) => void
  /** With `freeSolo`, shown when no option matches the text. */
  addText?: (text: string) => string
}

export type AutocompleteProps = SingleAutocompleteProps | MultipleAutocompleteProps

/**
 * A text input that suggests options as you type, with the matching parts highlighted. ↑/↓ move, Enter picks, Esc
 * closes. Without `freeSolo`, leaving the field without picking puts back the chosen value. With `multiple`, the
 * values are tags and Backspace in the empty input removes the last.
 */
export function Autocomplete(props: AutocompleteProps) {
  return props.multiple ? <MultipleAutocomplete {...props} /> : <SingleAutocomplete {...props} />
}

function SingleAutocomplete({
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
  clearLabel = 'Clear',
  filter = filterOptions,
  size = 'medium',
  startAdornment,
  disabled,
  id,
  className,
}: SingleAutocompleteProps) {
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
                label={clearLabel}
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
                <MenuListEmpty>{noOptionsText}</MenuListEmpty>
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
          <MenuListStatus>{listed && matches.length === 0 && query ? noOptionsText : ''}</MenuListStatus>
        </div>
      )}
    </Field>
  )
}

function MultipleAutocomplete({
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
  clearLabel = 'Clear',
  filter = filterOptions,
  size = 'medium',
  startAdornment,
  disabled,
  id,
  addText: addTextLabel = (typed) => `Press Enter to add "${typed}"`,
  className,
}: MultipleAutocompleteProps) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const matches = filter(options, text)

  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])
    setText('')
    setActive(-1)
  }
  const addText = () => {
    const tag = text.trim()
    if (!tag) return
    if (!value.includes(tag)) onChange([...value, tag])
    setText('')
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
    } else if (event.key === 'Enter') {
      if (open && active >= 0 && matches[active] !== undefined) {
        event.preventDefault()
        toggle(matches[active])
      } else if (freeSolo && text.trim()) {
        event.preventDefault()
        addText()
      }
    } else if (event.key === 'Backspace' && text === '' && value.length > 0) {
      event.preventDefault()
      onChange(value.slice(0, -1))
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const listed = open && !disabled
  const emptyText = freeSolo && text.trim() ? addTextLabel(text.trim()) : noOptionsText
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
          <div
            className={cn(inputBoxVariants({ size, error }), 'flex-wrap gap-1.5 py-1')}
            onMouseDown={(event) => {
              if (event.target !== event.currentTarget) return
              event.preventDefault()
              document.getElementById(inputId)?.focus()
              setOpen(true)
            }}
          >
            {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
            {value.length > 0 && (
              <ul className="contents m-0 list-none p-0">
                {value.map((tag) => (
                  <li key={tag} className="contents">
                    <Chip
                      size="small"
                      closeFocusable={false}
                      onClose={disabled ? undefined : () => onChange(value.filter((v) => v !== tag))}
                    >
                      {tag}
                    </Chip>
                  </li>
                ))}
              </ul>
            )}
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
              disabled={disabled}
              placeholder={value.length === 0 ? placeholder : undefined}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setActive(-1)
                setOpen(true)
              }}
              onKeyDown={onKeyDown}
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onBlur={() => {
                setOpen(false)
                if (freeSolo) addText()
                else setText('')
              }}
              className={cn(bareInput, 'min-w-20 py-1.5')}
            />
            {value.length > 0 && !disabled && (
              <IconButton
                label={clearLabel}
                size="small"
                edge="end"
                icon={<XIcon className="size-4" />}
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange([])
                  setText('')
                }}
                className="size-8"
              />
            )}
          </div>
          {listed && (
            <MenuList
              id={listId}
              aria-label={typeof label === 'string' ? label : undefined}
              aria-multiselectable
              hidden={matches.length === 0 && !text}
            >
              {matches.length === 0 ? (
                <MenuListEmpty>{emptyText}</MenuListEmpty>
              ) : (
                matches.map((option, index) => (
                  <MenuItem
                    key={option}
                    id={`${listId}-${index}`}
                    active={index === active}
                    chosen={value.includes(option)}
                    multiple
                    onSelect={() => toggle(option)}
                    onMouseEnter={() => setActive(index)}
                  >
                    <Highlight text={option} query={text} />
                  </MenuItem>
                ))
              )}
            </MenuList>
          )}
          <MenuListStatus>{listed && matches.length === 0 && text ? emptyText : ''}</MenuListStatus>
        </div>
      )}
    </Field>
  )
}
