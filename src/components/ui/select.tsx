import { type FocusEvent, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { CaretDownIcon, MagnifyingGlassIcon } from './icons'
import { MenuItem, MenuList } from './menu-list'

export type SelectOption<T extends string> = { value: T; label: string; disabled?: boolean; icon?: ReactNode }

export type SelectProps<T extends string> = FieldOwnProps & {
  options: readonly SelectOption<T>[]
  /** `''` shows the placeholder. */
  value: T | ''
  onChange: (value: T) => void
  /** Text shown while nothing is chosen. It cannot be chosen back. */
  placeholder?: string
  size?: 'small' | 'medium'
  startAdornment?: ReactNode
  /** The browser's own `<select>` instead of the menu list: the phone's picker, no option icons, no search. */
  native?: boolean
  /**
   * A search field at the top of the list, and typing on the closed select opens it with what was typed. `auto`
   * (default) shows it from 9 options up.
   */
  searchable?: boolean | 'auto'
  /** Accessible name and placeholder of the search field. */
  searchLabel?: string
  /** Shown when the search finds nothing. */
  noOptionsText?: string
  /** Form field name: the value goes in a hidden input (or the native select). */
  name?: string
  disabled?: boolean
  id?: string
  className?: string
}

/** How long typed letters add up to one search ("sa" finds "Salsa" before "Samba"). */
const TYPEAHEAD_MS = 600

/**
 * One choice from a list. Opens a MenuList under the field, like Autocomplete, with the keyboard of a native select:
 * ↑/↓ open and move, Home/End, typing a name jumps to it, Enter or Space picks, Esc closes. Long lists get a search
 * field (`searchable`). With `native`, the browser's own `<select>`.
 */
export function Select<T extends string>(props: SelectProps<T>) {
  const { label, hideLabel, helperText, error = false, required, fullWidth, id, className } = props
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
      {(ids) => (props.native ? <NativeSelect {...props} {...ids} /> : <MenuSelect {...props} {...ids} />)}
    </Field>
  )
}

type Ids = { id: string; labelId: string; describedBy: string | undefined }

function NativeSelect<T extends string>({
  options,
  value,
  onChange,
  placeholder,
  size = 'medium',
  error = false,
  required,
  startAdornment,
  name,
  disabled,
  id,
  describedBy,
}: SelectProps<T> & Ids) {
  return (
    <div className={inputBoxVariants({ size, error })}>
      {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
      <select
        id={id}
        name={name}
        disabled={disabled}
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
  )
}

/** From how many options `searchable="auto"` shows the search field. */
const SEARCH_FROM = 9

function MenuSelect<T extends string>({
  options,
  value,
  onChange,
  placeholder,
  size = 'medium',
  error = false,
  required,
  startAdornment,
  name,
  disabled,
  searchable = 'auto',
  searchLabel = 'Search',
  noOptionsText = 'No options',
  id,
  labelId,
  describedBy,
}: SelectProps<T> & Ids) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [query, setQuery] = useState('')
  const typed = useRef({ text: '', at: 0 })
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listId = `${id}-list`
  const search = searchable === true || (searchable === 'auto' && options.length >= SEARCH_FROM)
  const chosenIndex = options.findIndex((option) => option.value === value)
  const chosen = options[chosenIndex]

  // Indexes (into `options`) of the options shown, and of those that can be picked, in order.
  const shown = options.flatMap((option, index) => (!search || !query.trim() || matchesAll(option.label, query) ? [index] : []))
  const pickable = shown.filter((index) => !options[index].disabled)
  const first = pickable[0] ?? -1
  const last = pickable[pickable.length - 1] ?? -1
  const step = (from: number, direction: 1 | -1) => {
    const at = pickable.indexOf(from)
    if (at < 0) return direction === 1 ? first : last
    return pickable[Math.min(pickable.length - 1, Math.max(0, at + direction))]
  }

  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, listId])
  // The search field takes the focus when the list opens.
  useEffect(() => {
    if (open && search) searchRef.current?.focus()
  }, [open, search])

  const show = (at: number, text = '') => {
    setQuery(text)
    setActive(at)
    setOpen(true)
  }
  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus && search) buttonRef.current?.focus()
  }
  const pick = (index: number) => {
    if (index < 0 || options[index]?.disabled) return
    onChange(options[index].value)
    close(true)
  }
  const type = (text: string) => {
    setQuery(text)
    const matches = options.flatMap((option, index) =>
      !option.disabled && (!text.trim() || matchesAll(option.label, text)) ? [index] : [],
    )
    setActive(matches.includes(chosenIndex) && !text.trim() ? chosenIndex : (matches[0] ?? -1))
  }
  // Closes when the focus leaves the field and its list (moving between the button and the search keeps it open).
  const onBlur = (event: FocusEvent) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
  }

  /** Keys that move and pick, from the button or the search field. */
  const navigate = (event: KeyboardEvent, inSearch: boolean) => {
    const key = event.key
    const handled = () => event.preventDefault()
    if (key === 'ArrowDown') return (handled(), setActive(step(active, 1)), true)
    if (key === 'ArrowUp') return (handled(), setActive(step(active, -1)), true)
    if (!inSearch && key === 'Home') return (handled(), setActive(first), true)
    if (!inSearch && key === 'End') return (handled(), setActive(last), true)
    if (key === 'Enter' || (!inSearch && key === ' ')) return (handled(), pick(active), true)
    if (key === 'Escape') return (handled(), close(true), true)
    if (key === 'Tab') return (close(false), true)
    return false
  }

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const key = event.key
    const handled = () => event.preventDefault()
    if (!open) {
      const from = chosenIndex >= 0 ? chosenIndex : -1
      if (key === 'ArrowDown' || key === 'Enter' || key === ' ') return (handled(), show(from >= 0 ? from : first))
      if (key === 'ArrowUp') return (handled(), show(from >= 0 ? from : last))
      if (key === 'Home') return (handled(), show(first))
      if (key === 'End') return (handled(), show(last))
    } else if (navigate(event, false)) return
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    // With search, typing opens the list and searches; without it, typing a name jumps to it.
    if (search) {
      handled()
      setOpen(true)
      type(key)
      return
    }
    const now = Date.now()
    typed.current = { text: (now - typed.current.at < TYPEAHEAD_MS ? typed.current.text : '') + key.toLowerCase(), at: now }
    const found = options.findIndex((option) => !option.disabled && option.label.toLowerCase().startsWith(typed.current.text))
    if (found >= 0) show(found)
  }

  const items = shown.map((index) => {
    const option = options[index]
    return (
      <MenuItem
        key={option.value}
        id={`${listId}-${index}`}
        active={index === active}
        chosen={option.value === value}
        disabled={option.disabled}
        icon={option.icon}
        onSelect={() => pick(index)}
        onMouseEnter={() => !option.disabled && setActive(index)}
      >
        {search ? <Highlight text={option.label} query={query} /> : option.label}
      </MenuItem>
    )
  })
  const empty = <li className="px-2 py-1.5 text-sm text-muted-foreground">{noOptionsText}</li>

  return (
    <div ref={rootRef} className="relative">
      {/* A disabled button does not dim the box by itself (the box only reacts to disabled inputs). */}
      <div className={cn(inputBoxVariants({ size, error }), disabled && 'cursor-not-allowed opacity-60')}>
        {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
        <button
          ref={buttonRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && !search && active >= 0 ? `${listId}-${active}` : undefined}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-invalid={error || undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : show(chosenIndex >= 0 ? chosenIndex : first))}
          onKeyDown={onButtonKeyDown}
          onBlur={onBlur}
          className={cn(bareInput, 'flex cursor-pointer items-center gap-2 pr-7 text-left')}
        >
          {chosen?.icon && <span className="inline-flex shrink-0">{chosen.icon}</span>}
          <span className={cn('min-w-0 flex-1 truncate', !chosen && 'text-muted-foreground')}>
            {chosen?.label ?? placeholder ?? '\u00a0'}
          </span>
        </button>
        <CaretDownIcon
          className={cn('pointer-events-none absolute right-3 size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
        />
        {name !== undefined && <input type="hidden" name={name} value={value} />}
      </div>
      {open &&
        (search ? (
          // The search field and the options in one floating panel.
          <div className="absolute top-full left-0 z-30 mt-1 w-full rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md">
            <div className="flex items-center gap-2 border-b-2 border-border px-2 pb-1">
              <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-label={searchLabel}
                aria-expanded
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                autoComplete="off"
                placeholder={searchLabel}
                value={query}
                onChange={(event) => type(event.target.value)}
                onKeyDown={(event) => {
                  if (!event.nativeEvent.isComposing) navigate(event, true)
                }}
                onBlur={onBlur}
                className={cn(bareInput, 'h-9 text-sm')}
              />
            </div>
            <MenuList
              id={listId}
              aria-labelledby={labelId}
              floating={false}
              className="max-h-64 rounded-none border-0 p-0 pt-1 shadow-none"
            >
              {items.length ? items : empty}
            </MenuList>
          </div>
        ) : (
          <MenuList id={listId} aria-labelledby={labelId}>
            {items}
          </MenuList>
        ))}
    </div>
  )
}
