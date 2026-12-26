import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { CaretDownIcon } from './icons'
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
  /** The browser's own `<select>` instead of the menu list: the phone's picker, no option icons. */
  native?: boolean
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
 * ↑/↓ open and move, Home/End, typing a name jumps to it, Enter or Space picks, Esc closes. With `native`, the
 * browser's own `<select>`.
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
  id,
  labelId,
  describedBy,
}: SelectProps<T> & Ids) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const typed = useRef({ text: '', at: 0 })
  const listId = `${id}-list`
  const chosenIndex = options.findIndex((option) => option.value === value)
  const chosen = options[chosenIndex]

  const enabled = (index: number) => index >= 0 && index < options.length && !options[index].disabled
  /** The next enabled option from `from` in `direction`, or `from` when there is none. */
  const step = (from: number, direction: 1 | -1) => {
    for (let i = from + direction; i >= 0 && i < options.length; i += direction) if (enabled(i)) return i
    return from
  }
  const first = step(-1, 1)
  const last = step(options.length, -1)

  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, listId])

  const show = (at: number) => {
    setActive(at)
    setOpen(true)
  }
  const pick = (index: number) => {
    if (!enabled(index)) return
    onChange(options[index].value)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const key = event.key
    const handled = () => event.preventDefault()
    if (!open) {
      if (key === 'ArrowDown' || key === 'Enter' || key === ' ') return (handled(), show(chosenIndex >= 0 ? chosenIndex : first))
      if (key === 'ArrowUp') return (handled(), show(chosenIndex >= 0 ? chosenIndex : last))
      if (key === 'Home') return (handled(), show(first))
      if (key === 'End') return (handled(), show(last))
    } else {
      if (key === 'ArrowDown') return (handled(), setActive(step(active, 1)))
      if (key === 'ArrowUp') return (handled(), setActive(step(active, -1)))
      if (key === 'Home') return (handled(), setActive(first))
      if (key === 'End') return (handled(), setActive(last))
      if (key === 'Enter' || key === ' ') return (handled(), pick(active))
      if (key === 'Escape') return (handled(), setOpen(false))
      if (key === 'Tab') return setOpen(false)
    }
    // Typing a name jumps to the first enabled option that starts with it.
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < TYPEAHEAD_MS ? typed.current.text : '') + key.toLowerCase(), at: now }
      const found = options.findIndex((option, i) => enabled(i) && option.label.toLowerCase().startsWith(typed.current.text))
      if (found >= 0) show(found)
    }
  }

  return (
    <div className="relative">
      {/* A disabled button does not dim the box by itself (the box only reacts to disabled inputs). */}
      <div className={cn(inputBoxVariants({ size, error }), disabled && 'cursor-not-allowed opacity-60')}>
        {startAdornment && <span className="inline-flex shrink-0 items-center text-muted-foreground">{startAdornment}</span>}
        <button
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-invalid={error || undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : show(chosenIndex >= 0 ? chosenIndex : first))}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
          // The box shows the focus: the button fills it, so its own ring would sit inside the border.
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
      {open && (
        <MenuList id={listId} aria-labelledby={labelId}>
          {options.map((option, index) => (
            <MenuItem
              key={option.value}
              id={`${listId}-${index}`}
              active={index === active}
              chosen={option.value === value}
              disabled={option.disabled}
              icon={option.icon}
              onSelect={() => pick(index)}
              onMouseEnter={() => enabled(index) && setActive(index)}
            >
              {option.label}
            </MenuItem>
          ))}
        </MenuList>
      )}
    </div>
  )
}
