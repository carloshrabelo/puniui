import { type KeyboardEvent, type ReactNode, useId, useLayoutEffect, useRef, useState } from 'react'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { Highlight } from './highlight'
import { MenuItem, MenuList } from './menu-list'

export type MentionOption = {
  /** Inserted after the prefix, e.g. `ana.lima`. */
  value: string
  /** Shown in the list. Defaults to `value`. */
  label?: string
  icon?: ReactNode
  disabled?: boolean
}

export type MentionsProps = FieldOwnProps & {
  value: string
  onChange: (value: string) => void
  /** The suggestions; or a function of the prefix typed, e.g. people for `@` and tags for `#`. */
  options: readonly MentionOption[] | ((prefix: string) => readonly MentionOption[])
  /** Characters that start a mention. */
  prefix?: string | readonly string[]
  /** Inserted after a mention. */
  split?: string
  /** Default filter: every word of the text after the prefix, in the label or the value. */
  filter?: (option: MentionOption, query: string) => boolean
  /** Called when a mention is inserted. */
  onSelect?: (option: MentionOption, prefix: string) => void
  placeholder?: string
  rows?: number
  noOptionsText?: string
  /** Announced to screen readers as the suggestions change. */
  suggestionsText?: (count: number) => string
  size?: 'small' | 'medium'
  name?: string
  disabled?: boolean
  id?: string
  className?: string
}

const defaultFilter = (option: MentionOption, query: string) =>
  !query || matchesAll(`${option.label ?? option.value} ${option.value}`, query)

/** The mention being typed at the caret: its prefix, the text after it and where it starts. */
function mentionAt(text: string, caret: number, prefixes: readonly string[]) {
  const before = text.slice(0, caret)
  const start = Math.max(before.lastIndexOf(' '), before.lastIndexOf('\n')) + 1
  const word = before.slice(start)
  const prefix = prefixes.find((p) => word.startsWith(p))
  return prefix === undefined ? null : { prefix, query: word.slice(prefix.length), start }
}

/** Where the caret is inside a textarea, in pixels from its top left (a hidden copy measures it). */
function caretPosition(textarea: HTMLTextAreaElement, position: number) {
  const mirror = document.createElement('div')
  const style = getComputedStyle(textarea)
  for (const property of [
    'boxSizing',
    'width',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
    'fontFamily',
    'fontSize',
    'fontWeight',
    'fontStyle',
    'letterSpacing',
    'lineHeight',
    'textTransform',
    'wordSpacing',
    'tabSize',
  ] as const)
    mirror.style[property] = style[property]
  mirror.style.position = 'absolute'
  mirror.style.visibility = 'hidden'
  mirror.style.whiteSpace = 'pre-wrap'
  mirror.style.overflowWrap = 'break-word'
  mirror.textContent = textarea.value.slice(0, position)
  const marker = document.createElement('span')
  marker.textContent = textarea.value.slice(position) || '.'
  mirror.appendChild(marker)
  document.body.appendChild(mirror)
  // From the textarea to its box (positioned, 2px border), which sits at the top left of the wrapper.
  const result = {
    top: textarea.offsetTop + 2 + marker.offsetTop - textarea.scrollTop + (Number.parseFloat(style.lineHeight) || 20),
    left: textarea.offsetLeft + 2 + marker.offsetLeft,
  }
  mirror.remove()
  return result
}

/**
 * A text area that suggests people (or tags) as you type a prefix such as `@`: the list opens at the caret, ↑/↓ move,
 * Enter or Tab insert the mention, Esc closes the list.
 */
export function Mentions({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  options,
  prefix = '@',
  split = ' ',
  filter = defaultFilter,
  onSelect,
  placeholder,
  rows = 3,
  noOptionsText = 'No matches',
  suggestionsText = (count) => `${count} suggestions`,
  size = 'medium',
  name,
  disabled,
  id,
  className,
}: MentionsProps) {
  const prefixes = typeof prefix === 'string' ? [prefix] : prefix
  const [caret, setCaret] = useState(0)
  const [dismissed, setDismissed] = useState<number | null>(null)
  const [active, setActive] = useState(0)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [focused, setFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const pendingCaret = useRef<number | null>(null)
  const listId = useId()

  const mention = focused ? mentionAt(value, caret, prefixes) : null
  const list = mention ? (typeof options === 'function' ? options(mention.prefix) : options) : []
  const matches = mention ? list.filter((option) => filter(option, mention.query)) : []
  const open = mention !== null && dismissed !== mention.start && !disabled

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    if (pendingCaret.current !== null) {
      textarea.setSelectionRange(pendingCaret.current, pendingCaret.current)
      setCaret(pendingCaret.current)
      pendingCaret.current = null
    }
    if (mention) setPosition(caretPosition(textarea, mention.start))
  }, [value, mention?.start])

  const sync = () => setCaret(textareaRef.current?.selectionStart ?? 0)
  const insert = (option: MentionOption) => {
    if (!mention || option.disabled) return
    const text = `${mention.prefix}${option.value}${split}`
    const end = mention.start + mention.prefix.length + mention.query.length
    pendingCaret.current = mention.start + text.length
    onChange(value.slice(0, mention.start) + text + value.slice(end))
    onSelect?.(option, mention.prefix)
    setActive(0)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open || event.nativeEvent.isComposing) return
    const count = matches.length
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && count) {
      event.preventDefault()
      const next = event.key === 'ArrowDown' ? (active + 1) % count : (active - 1 + count) % count
      setActive(next)
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if ((event.key === 'Enter' || event.key === 'Tab') && matches[active]) {
      event.preventDefault()
      insert(matches[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDismissed(mention?.start ?? null)
    }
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
        <div className="relative">
          <div className={cn(inputBoxVariants({ size, error }), 'items-stretch')}>
            <textarea
              ref={textareaRef}
              id={inputId}
              name={name}
              rows={rows}
              aria-autocomplete="list"
              aria-controls={open ? listId : undefined}
              aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              required={required}
              disabled={disabled}
              placeholder={placeholder}
              value={value}
              onChange={(event) => {
                onChange(event.target.value)
                setCaret(event.target.selectionStart)
                setActive(0)
                setDismissed(null)
              }}
              onKeyDown={onKeyDown}
              onKeyUp={(event) => (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End') && !open && sync()}
              onClick={sync}
              onSelect={sync}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className={cn(bareInput, 'resize-y')}
            />
          </div>
          {open && (
            <MenuList
              id={listId}
              aria-label={typeof label === 'string' ? label : undefined}
              floating={false}
              className="absolute z-30 w-56"
              style={{ top: position.top + 4, left: `min(${Math.max(0, position.left)}px, calc(100% - 14rem))` }}
            >
              {matches.length === 0 ? (
                <li className="px-2 py-1.5 text-sm text-muted-foreground">{noOptionsText}</li>
              ) : (
                matches.map((option, index) => (
                  <MenuItem
                    key={option.value}
                    id={`${listId}-${index}`}
                    active={index === active}
                    disabled={option.disabled}
                    icon={option.icon}
                    onSelect={() => insert(option)}
                    onMouseEnter={() => setActive(index)}
                  >
                    <Highlight text={option.label ?? option.value} query={mention.query} />
                  </MenuItem>
                ))
              )}
            </MenuList>
          )}
          {/* Says how many suggestions there are, as they change. */}
          <span role="status" className="sr-only">
            {open ? (matches.length ? suggestionsText(matches.length) : noOptionsText) : ''}
          </span>
        </div>
      )}
    </Field>
  )
}
