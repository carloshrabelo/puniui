import { type FocusEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { CaretDownIcon, CaretRightIcon, CheckIcon, MagnifyingGlassIcon } from './icons'
import { MenuListEmpty, MenuListStatus } from './menu-list'

export type CascaderOption = {
  value: string
  label: string
  children?: readonly CascaderOption[]
  disabled?: boolean
}

export type CascaderProps = FieldOwnProps & {
  options: readonly CascaderOption[]
  /** The path of values, from the first column to the chosen option. `[]` shows the placeholder. */
  value: readonly string[]
  onChange: (value: string[], options: CascaderOption[]) => void
  placeholder?: string
  /** `hover`: the next column opens when the pointer rests on an option. */
  expandTrigger?: 'click' | 'hover'
  /** Any option can be chosen, not only the last level. */
  changeOnSelect?: boolean
  /** Between the labels of the path. */
  separator?: string
  /** A search field that lists every path containing the text. */
  searchable?: boolean
  searchLabel?: string
  noOptionsText?: string
  size?: 'small' | 'medium'
  name?: string
  disabled?: boolean
  id?: string
  className?: string
}

/** The options along a path of values. */
function optionsAt(options: readonly CascaderOption[], path: readonly string[]): CascaderOption[] {
  const found: CascaderOption[] = []
  let level: readonly CascaderOption[] | undefined = options
  for (const value of path) {
    const option: CascaderOption | undefined = level?.find((item) => item.value === value)
    if (!option) break
    found.push(option)
    level = option.children
  }
  return found
}

/** Every path that can be chosen: to the leaves, and to every option with `changeOnSelect`. */
function allPaths(options: readonly CascaderOption[], any: boolean, prefix: CascaderOption[] = []): CascaderOption[][] {
  return options.flatMap((option) => {
    if (option.disabled) return []
    const path = [...prefix, option]
    const below = option.children?.length ? allPaths(option.children, any, path) : []
    return option.children?.length ? (any ? [path, ...below] : below) : [path]
  })
}

/**
 * Picks an option from nested levels, one column per level, e.g. country, city, neighbourhood. The field shows the
 * whole path ("Portugal / Lisbon / Alfama"). Keyboard: ↑/↓ move in a column, → or Enter open the next column, ← goes
 * back, Enter on the last level picks, Esc closes.
 */
export function Cascader({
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
  expandTrigger = 'click',
  changeOnSelect = false,
  separator = ' / ',
  searchable = false,
  searchLabel = 'Search',
  noOptionsText = 'No options',
  size = 'medium',
  name,
  disabled,
  id,
  className,
}: CascaderProps) {
  const [open, setOpen] = useState(false)
  // The opened path while browsing (values), and the active column.
  const [trail, setTrail] = useState<string[]>([])
  const [column, setColumn] = useState(0)
  const [query, setQuery] = useState('')
  const [activeMatch, setActiveMatch] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const chosen = optionsAt(options, value)

  // The columns: the first level, then the children of each opened option.
  const trailOptions = optionsAt(options, trail)
  const columns: (readonly CascaderOption[])[] = [options]
  for (const option of trailOptions) if (option.children?.length) columns.push(option.children)

  const searching = searchable && query.trim() !== ''
  const matches = searching ? allPaths(options, changeOnSelect).filter((path) => matchesAll(path.map((o) => o.label).join(' '), query)) : []

  const optionId = (col: number, val: string) => `${listId}-${col}-${val}`
  const activeValue = trail[column]
  const activeId = searching
    ? matches[activeMatch]
      ? `${listId}-match-${activeMatch}`
      : undefined
    : activeValue !== undefined
      ? optionId(column, activeValue)
      : undefined

  useEffect(() => {
    if (open && activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [open, activeId])
  useEffect(() => {
    if (open && searchable) searchRef.current?.focus()
  }, [open, searchable])

  const show = () => {
    const start = value.length ? [...value] : options.find((o) => !o.disabled) ? [options.find((o) => !o.disabled)!.value] : []
    setTrail(start)
    setColumn(Math.max(0, start.length - 1))
    setQuery('')
    setActiveMatch(0)
    setOpen(true)
  }
  const close = (refocus: boolean) => {
    setOpen(false)
    setQuery('')
    if (refocus) buttonRef.current?.focus()
  }
  const commit = (path: CascaderOption[]) => {
    onChange(
      path.map((o) => o.value),
      path,
    )
    close(true)
  }
  const onBlur = (event: FocusEvent) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) close(false)
  }

  /** Activates an option of a column: opens its children, or picks it if it is the last level. */
  const activate = (col: number, option: CascaderOption, pickLeaf: boolean) => {
    if (option.disabled) return
    const next = [...trail.slice(0, col), option.value]
    setTrail(next)
    setColumn(col)
    const leaf = !option.children?.length
    if (pickLeaf && (leaf || changeOnSelect)) {
      if (leaf) return commit(optionsAt(options, next))
      onChange(next, optionsAt(options, next))
    }
  }

  const move = (direction: 1 | -1) => {
    const list = columns[column] ?? []
    const enabled = list.filter((o) => !o.disabled)
    if (!enabled.length) return
    const at = enabled.findIndex((o) => o.value === activeValue)
    const next = enabled[at < 0 ? 0 : (at + direction + enabled.length) % enabled.length]
    setTrail([...trail.slice(0, column), next.value])
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const key = event.key
    const handled = () => event.preventDefault()
    if (!open) {
      if (key === 'ArrowDown' || key === 'Enter' || key === ' ') return (handled(), show())
      return
    }
    if (key === 'Escape') return (handled(), close(true))
    if (key === 'Tab') return close(false)
    if (searching) {
      if (key === 'ArrowDown') return (handled(), setActiveMatch((activeMatch + 1) % Math.max(1, matches.length)))
      if (key === 'ArrowUp') return (handled(), setActiveMatch((activeMatch - 1 + matches.length) % Math.max(1, matches.length)))
      if (key === 'Enter' && matches[activeMatch]) return (handled(), commit(matches[activeMatch]))
      return
    }
    const current = trailOptions[column]
    if (key === 'ArrowDown') return (handled(), move(1))
    if (key === 'ArrowUp') return (handled(), move(-1))
    if (key === 'ArrowRight' && current?.children?.length) {
      handled()
      const first = current.children.find((o) => !o.disabled)
      if (first) {
        setTrail([...trail.slice(0, column + 1), first.value])
        setColumn(column + 1)
      }
      return
    }
    if (key === 'ArrowLeft' && column > 0) {
      handled()
      setTrail(trail.slice(0, column))
      setColumn(column - 1)
      return
    }
    if (key === 'Enter' || (key === ' ' && !searchable)) {
      handled()
      if (!current) return
      if (current.children?.length) {
        if (changeOnSelect) onChange(trail.slice(0, column + 1), optionsAt(options, trail.slice(0, column + 1)))
        const first = current.children.find((o) => !o.disabled)
        if (first) {
          setTrail([...trail.slice(0, column + 1), first.value])
          setColumn(column + 1)
        }
      } else commit(optionsAt(options, trail.slice(0, column + 1)))
    }
  }

  const text = chosen.map((o) => o.label).join(separator)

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
      {({ id: buttonId, labelId, describedBy }) => (
        <div ref={rootRef} className="relative">
          <div className={cn(inputBoxVariants({ size, error }), disabled && 'cursor-not-allowed opacity-60')}>
            <button
              ref={buttonRef}
              id={buttonId}
              type="button"
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={open && !searchable ? columns.map((_, col) => `${listId}-col-${col}`).join(' ') : undefined}
              aria-activedescendant={open && !searchable ? activeId : undefined}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              aria-required={required || undefined}
              disabled={disabled}
              onClick={() => (open ? close(false) : show())}
              onKeyDown={onKeyDown}
              onBlur={onBlur}
              className={cn(bareInput, 'flex cursor-pointer items-center pr-7 text-left')}
            >
              <span className={cn('min-w-0 flex-1 truncate', !text && 'text-muted-foreground')}>{text || placeholder || '\u00a0'}</span>
            </button>
            <CaretDownIcon
              className={cn(
                'pointer-events-none absolute right-3 size-4 text-muted-foreground transition-transform motion-reduce:transition-none',
                open && 'rotate-180',
              )}
            />
            {name !== undefined && <input type="hidden" name={name} value={value.join('/')} />}
          </div>
          {open && (
            <div
              onBlur={onBlur}
              className="absolute top-full left-0 z-30 mt-1 w-max max-w-[calc(100vw-2rem)] rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {searchable && (
                <div className="flex items-center gap-2 border-b-2 border-border px-2 pb-1">
                  <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" />
                  <input
                    ref={searchRef}
                    type="text"
                    role="combobox"
                    aria-label={searchLabel}
                    aria-expanded
                    aria-controls={searching ? `${listId}-matches` : columns.map((_, col) => `${listId}-col-${col}`).join(' ')}
                    aria-autocomplete="list"
                    aria-activedescendant={activeId}
                    autoComplete="off"
                    placeholder={searchLabel}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setActiveMatch(0)
                    }}
                    onKeyDown={(event) => !event.nativeEvent.isComposing && onKeyDown(event)}
                    className={cn(bareInput, 'h-9 min-w-56 text-sm')}
                  />
                </div>
              )}
              {searching ? (
                <ul
                  id={`${listId}-matches`}
                  role="listbox"
                  aria-label={searchLabel}
                  className="m-0 max-h-72 list-none overflow-y-auto p-0 pt-1"
                >
                  {matches.length === 0 && <MenuListEmpty>{noOptionsText}</MenuListEmpty>}
                  {matches.map((path, index) => {
                    const pathText = path.map((o) => o.label).join(separator)
                    return (
                      <li
                        key={path.map((o) => o.value).join('/')}
                        id={`${listId}-match-${index}`}
                        role="option"
                        aria-selected={index === activeMatch}
                        data-active={index === activeMatch || undefined}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setActiveMatch(index)}
                        onClick={() => commit(path)}
                        className="cursor-pointer rounded-lg px-2 py-2 text-sm data-active:bg-accent"
                      >
                        <Highlight text={pathText} query={query} />
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className="flex">
                  {columns.map((list, col) => (
                    <ul
                      key={col}
                      id={`${listId}-col-${col}`}
                      role="listbox"
                      aria-label={col === 0 ? (typeof label === 'string' ? label : 'Options') : trailOptions[col - 1]?.label}
                      className={cn(
                        'm-0 max-h-72 w-44 list-none overflow-y-auto p-0',
                        col > 0 && 'border-l-2 border-border pl-1',
                        searchable && 'pt-1',
                      )}
                    >
                      {list.map((option) => {
                        const isOpen = trail[col] === option.value
                        const isActive = isOpen && col === column
                        const isChosen = value[col] === option.value && chosen.length > col
                        return (
                          <li
                            key={option.value}
                            id={optionId(col, option.value)}
                            role="option"
                            aria-selected={isActive}
                            aria-disabled={option.disabled || undefined}
                            data-open={isOpen || undefined}
                            data-active={isActive || undefined}
                            onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() =>
                              expandTrigger === 'hover' && !option.disabled && option.children?.length && activate(col, option, false)
                            }
                            onClick={() => activate(col, option, true)}
                            className={cn(
                              'flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-accent data-open:bg-accent data-active:bg-primary/12 data-active:text-primary-ink',
                              isChosen && 'font-bold',
                              option.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent',
                            )}
                          >
                            <span className="min-w-0 flex-1 truncate">{option.label}</span>
                            {option.children?.length ? (
                              <CaretRightIcon className="size-4 shrink-0 text-muted-foreground" />
                            ) : (
                              isChosen && <CheckIcon className="size-4 shrink-0" />
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  ))}
                </div>
              )}
            </div>
          )}
          {searchable && <MenuListStatus>{open && searching && matches.length === 0 ? noOptionsText : ''}</MenuListStatus>}
        </div>
      )}
    </Field>
  )
}
