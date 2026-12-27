import {
  type ClipboardEvent,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cn } from '../../../lib/utils'
import { focusRing } from '../button'
import { Field, type FieldOwnProps, inputBoxVariants } from '../field'
import { MenuItem, MenuList } from '../menu-list'
import { Tooltip } from '../tooltip'
import { caretRect, readSelection, render, serialize, writeSelection } from './dom'
import { History } from './history'
import { decorate, type Segment, segments } from './segments'
import { ariaKeyShortcuts, matchesShortcut, shortcutText } from './shortcuts'
import type { RichTextEditorApi, RichTextPlugin, SuggestionItem, TextRange, ToolbarItem } from './types'

export type RichTextEditorProps = FieldOwnProps & {
  /** The stored value: the text after the plugins' `serialize`. */
  value: string
  onChange: (value: string) => void
  /** What the editor can do: formatting, mentions, hashtags, history, or your own. */
  plugins?: readonly RichTextPlugin[]
  placeholder?: string
  /** Lines of text the editor fits before it grows. */
  rows?: number
  /** Lines of text it grows to before it scrolls. */
  maxRows?: number
  /** Shows the plugins' buttons above the text. */
  toolbar?: boolean
  /** Name of the toolbar, for screen readers. */
  toolbarLabel?: string
  /** Announced to screen readers as the suggestions change. */
  suggestionsText?: (count: number) => string
  size?: 'small' | 'medium'
  disabled?: boolean
  /** The text can be selected and copied, not changed. */
  readOnly?: boolean
  /** Sends the value with a form, in a hidden input. */
  name?: string
  id?: string
  className?: string
  onFocus?: () => void
  onBlur?: () => void
  /** The editor's API: insert text, transform the selection, undo… */
  ref?: Ref<RichTextEditorApi>
}

/** The suggestions open at the caret: the plugin, the trigger and query, where the list goes and its state. */
type Suggesting = {
  plugin: number
  start: number
  end: number
  query: string
  top: number
  left: number
  active: number
  variant: number
}

/** Width of the suggestions (w-72). */
const LIST_WIDTH = 288

const parseWith = (plugins: readonly RichTextPlugin[], value: string) =>
  plugins.reduceRight((text, plugin) => (plugin.parse ? plugin.parse(text) : text), value)
const serializeWith = (plugins: readonly RichTextPlugin[], text: string) =>
  plugins.reduce((value, plugin) => (plugin.serialize ? plugin.serialize(value) : value), text)

const clampRange = ({ start, end }: TextRange, length: number): TextRange => {
  const a = Math.max(0, Math.min(start, length))
  const b = Math.max(0, Math.min(end, length))
  return { start: Math.min(a, b), end: Math.max(a, b) }
}

const TOOL =
  'touch-target inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent [&_svg]:size-[18px]'

/**
 * A text editor with plugins. The value is plain text (WhatsApp-style `*bold*` by default, or Markdown), and the
 * plugins decide how it looks while it is edited (marks and chips), which buttons and shortcuts it has, and what it
 * suggests at the caret, such as people after `@`.
 */
export function RichTextEditor({
  label,
  hideLabel,
  helperText,
  error = false,
  required,
  fullWidth,
  value,
  onChange,
  plugins = [],
  placeholder,
  rows = 4,
  maxRows,
  toolbar = true,
  toolbarLabel = 'Formatting',
  suggestionsText = (count) => `${count} suggestions`,
  size = 'medium',
  disabled = false,
  readOnly = false,
  name,
  id,
  className,
  onFocus,
  onBlur,
  ref,
}: RichTextEditorProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  // The editor keeps its state in refs: the element is redrawn by hand, outside React.
  const pluginsRef = useRef(plugins)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const textRef = useRef('')
  const lastEmitted = useRef<string | null>(null)
  const lastSelection = useRef<TextRange>({ start: 0, end: 0 })
  const drawn = useRef<Segment[]>([])
  const history = useRef<History | null>(null)
  const composing = useRef(false)
  // The trigger closed with Esc ("plugin:start"): its list opens again only for a new trigger.
  const dismissed = useRef<string | null>(null)
  const editable = !disabled && !readOnly
  const editableRef = useRef(editable)
  editableRef.current = editable

  const [empty, setEmpty] = useState(true)
  const [suggesting, setSuggesting] = useState<Suggesting | null>(null)
  // Counts changes, so the toolbar checks again which buttons are disabled.
  const [, setVersion] = useState(0)

  const focused = () => !!rootRef.current && document.activeElement === rootRef.current

  /** Redraws the text with the plugins' decorations; puts the selection back if the element changed (or `force`). */
  const draw = (selection: TextRange | null, { typing = false, force = false } = {}) => {
    const root = rootRef.current
    if (!root) return
    const text = textRef.current
    const caret = typing && selection && selection.start === selection.end ? selection.end : null
    drawn.current = segments(text, decorate(pluginsRef.current, text, { caret }))
    const changed = render(root, drawn.current, text)
    if (selection && focused() && (changed || force)) writeSelection(root, clampRange(selection, text.length))
    setEmpty(text === '')
  }

  const emit = () => {
    const next = serializeWith(pluginsRef.current, textRef.current)
    if (next === lastEmitted.current) return
    lastEmitted.current = next
    onChangeRef.current(next)
  }

  /** Opens, moves or closes the suggestions for the text before the caret. */
  const refreshSuggestions = () => {
    const root = rootRef.current
    const wrapper = wrapperRef.current
    const selection = root && focused() ? readSelection(root) : null
    if (!root || !wrapper || !selection || selection.start !== selection.end || !editableRef.current) {
      setSuggesting(null)
      return
    }
    const before = textRef.current.slice(0, selection.end)
    for (const [index, plugin] of pluginsRef.current.entries()) {
      const match = plugin.suggest?.match(before)
      if (!match) continue
      if (dismissed.current === `${index}:${match.start}`) break
      const caret = caretRect()
      const box = wrapper.getBoundingClientRect()
      const top = (caret ? caret.bottom : box.top) - box.top + 4
      const left = Math.max(0, Math.min((caret ? caret.left : box.left) - box.left, box.width - LIST_WIDTH))
      setSuggesting((current) => {
        const same = current?.plugin === index && current.start === match.start
        return {
          plugin: index,
          start: match.start,
          end: selection.end,
          query: match.query,
          top,
          left,
          active: same && current.query === match.query ? current.active : 0,
          variant: same ? current.variant : 0,
        }
      })
      return
    }
    setSuggesting(null)
  }

  /** A new text and selection: one undo step (or part of the current burst of typing), drawn and sent out. */
  const commit = (text: string, selection: TextRange, typing: boolean) => {
    textRef.current = text
    lastSelection.current = selection
    history.current?.push({ text, selection }, typing)
    draw(selection, { typing, force: !typing })
    emit()
    refreshSuggestions()
    setVersion((version) => version + 1)
  }

  /** Reads back what the browser changed in the element (typing, deleting, dropping, spellcheck fixes). */
  const reconcile = () => {
    const root = rootRef.current
    if (!root || composing.current) return
    const text = serialize(root)
    commit(text, readSelection(root) ?? { start: text.length, end: text.length }, true)
  }

  const focusEditor = () => {
    const root = rootRef.current
    if (root && document.activeElement !== root) root.focus({ preventScroll: true })
  }

  const restore = (entry: { text: string; selection: TextRange } | undefined) => {
    if (!entry) return
    textRef.current = entry.text
    lastSelection.current = entry.selection
    focusEditor()
    draw(entry.selection, { force: true })
    emit()
    refreshSuggestions()
    setVersion((version) => version + 1)
  }

  // Created once: every function reads the refs, so it never goes stale.
  const api = useMemo<RichTextEditorApi>(() => {
    const getSelection = () => {
      const root = rootRef.current
      return clampRange((root && readSelection(root)) ?? lastSelection.current, textRef.current.length)
    }
    const replace: RichTextEditorApi['replace'] = (range, insert, select = 'end') => {
      if (!editableRef.current) return
      const current = textRef.current
      const { start, end } = clampRange(range, current.length)
      const next = current.slice(0, start) + insert + current.slice(end)
      const selection =
        select === 'end'
          ? { start: start + insert.length, end: start + insert.length }
          : select === 'inserted'
            ? { start, end: start + insert.length }
            : clampRange(select, next.length)
      focusEditor()
      commit(next, selection, false)
    }
    return {
      getText: () => textRef.current,
      getSelection,
      setSelection: (start, end = start) => {
        const root = rootRef.current
        if (!root) return
        const selection = clampRange({ start, end }, textRef.current.length)
        lastSelection.current = selection
        focusEditor()
        writeSelection(root, selection)
        refreshSuggestions()
      },
      replace,
      insertText: (text) => replace(getSelection(), text),
      transformSelection: (transform, emptySelection) => {
        const selection = getSelection()
        if (selection.start === selection.end) {
          if (!emptySelection) return
          const caret = selection.start + emptySelection.caret
          replace(selection, emptySelection.text, { start: caret, end: caret })
          return
        }
        replace(selection, transform(textRef.current.slice(selection.start, selection.end)), 'inserted')
      },
      transformLines: (transform) => {
        const text = textRef.current
        const selection = getSelection()
        const start = selection.start > 0 ? text.lastIndexOf('\n', selection.start - 1) + 1 : 0
        // A selection that ends at the start of a line does not take that line.
        const last = selection.end > selection.start && text[selection.end - 1] === '\n' ? selection.end - 1 : selection.end
        const newline = text.indexOf('\n', last)
        const end = newline === -1 ? text.length : newline
        replace({ start, end }, transform(text.slice(start, end)), selection.start === selection.end ? 'end' : 'inserted')
      },
      undo: () => restore(history.current?.undo()),
      redo: () => restore(history.current?.redo()),
      canUndo: () => !!history.current?.canUndo(),
      canRedo: () => !!history.current?.canRedo(),
      focus: () => {
        focusEditor()
        const root = rootRef.current
        if (root) writeSelection(root, lastSelection.current)
      },
    }
    // The functions above only read refs and state setters.
  }, [])

  useImperativeHandle(ref, () => api, [api])

  // New plugins (a new list of people, say): redraw with their decorations.
  useLayoutEffect(() => {
    pluginsRef.current = plugins
    if (lastEmitted.current !== null) draw(focused() ? readSelection(rootRef.current!) : null)
  }, [plugins])

  // A value from outside (not the one the editor just sent): start over from it.
  useLayoutEffect(() => {
    if (value === lastEmitted.current) return
    lastEmitted.current = value
    const text = parseWith(pluginsRef.current, value)
    textRef.current = text
    const selection = clampRange(lastSelection.current, text.length)
    lastSelection.current = selection
    if (history.current) history.current.reset({ text, selection })
    else history.current = new History({ text, selection })
    draw(focused() ? selection : null, { force: true })
    setVersion((version) => version + 1)
  }, [value])

  // The browser's own input events, which React does not pass on as they are.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const onBeforeInput = (event: InputEvent) => {
      if (!editableRef.current) return
      const type = event.inputType
      if (type === 'historyUndo' || type === 'historyRedo') {
        event.preventDefault()
        if (type === 'historyUndo') api.undo()
        else api.redo()
      } else if (type === 'insertParagraph' || type === 'insertLineBreak') {
        // A line break in the text, never a <div> or <br>.
        event.preventDefault()
        api.insertText('\n')
      } else if (type.startsWith('delete')) {
        // Next to a chip, Backspace and Delete take the whole chip (the browser would only take its anchor).
        const selection = readSelection(root)
        if (!selection || selection.start !== selection.end) return
        const backward = type.includes('Backward')
        const chip = drawn.current.find((segment) => segment.chip && (backward ? segment.end : segment.start) === selection.end)
        if (!chip) return
        event.preventDefault()
        api.replace(chip, '')
      }
    }
    const onInput = (event: Event) => {
      if (!(event as InputEvent).isComposing) reconcile()
    }
    const onCompositionStart = () => {
      composing.current = true
    }
    const onCompositionEnd = () => {
      composing.current = false
      reconcile()
    }
    root.addEventListener('beforeinput', onBeforeInput)
    root.addEventListener('input', onInput)
    root.addEventListener('compositionstart', onCompositionStart)
    root.addEventListener('compositionend', onCompositionEnd)
    return () => {
      root.removeEventListener('beforeinput', onBeforeInput)
      root.removeEventListener('input', onInput)
      root.removeEventListener('compositionstart', onCompositionStart)
      root.removeEventListener('compositionend', onCompositionEnd)
    }
    // reconcile and api only read refs.
  }, [api])

  // The caret moved (a click, the arrow keys): chips form around it again, and the suggestions follow it.
  useEffect(() => {
    const onSelectionChange = () => {
      const root = rootRef.current
      if (!root || !focused() || composing.current) return
      const selection = readSelection(root)
      if (!selection) return
      const moved = selection.start !== lastSelection.current.start || selection.end !== lastSelection.current.end
      lastSelection.current = selection
      history.current?.push({ text: textRef.current, selection })
      if (moved && selection.start === selection.end) draw(selection)
      refreshSuggestions()
    }
    document.addEventListener('selectionchange', onSelectionChange)
    return () => document.removeEventListener('selectionchange', onSelectionChange)
  }, [])

  // Keeps the active suggestion in view.
  useEffect(() => {
    if (suggesting) document.getElementById(`${listId}-${suggesting.active}`)?.scrollIntoView({ block: 'nearest' })
  }, [suggesting?.active, listId])

  const suggester = suggesting ? pluginsRef.current[suggesting.plugin]?.suggest : undefined
  const items: readonly SuggestionItem[] = suggesting && suggester ? suggester.items(suggesting.query) : []
  const listOpen = !!suggesting && !!suggester && (items.length > 0 || !!suggester.emptyText)

  const choose = (item: SuggestionItem) => {
    if (!suggesting || !suggester || item.disabled) return
    const variant = suggester.variants?.[suggesting.variant]
    const text = typeof item.text === 'function' ? item.text(variant) : item.text
    api.replace({ start: suggesting.start, end: suggesting.end }, text)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.nativeEvent.isComposing || !editable) return
    if (listOpen && suggesting && suggester) {
      const count = items.length
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && count && !event.altKey) {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        setSuggesting({ ...suggesting, active: (suggesting.active + step + count) % count })
        return
      }
      if ((event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey && items[suggesting.active]) {
        event.preventDefault()
        choose(items[suggesting.active])
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        dismissed.current = `${suggesting.plugin}:${suggesting.start}`
        setSuggesting(null)
        return
      }
      const variants = suggester.variants?.length ?? 0
      if (event.altKey && variants && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault()
        const step = event.key === 'ArrowRight' ? 1 : -1
        setSuggesting({ ...suggesting, variant: (suggesting.variant + step + variants) % variants })
        return
      }
    }
    if (matchesShortcut(event, 'Mod+Z')) {
      event.preventDefault()
      api.undo()
      return
    }
    if (matchesShortcut(event, 'Mod+Shift+Z') || matchesShortcut(event, 'Mod+Y')) {
      event.preventDefault()
      api.redo()
      return
    }
    for (const plugin of pluginsRef.current)
      for (const shortcut of plugin.shortcuts ?? [])
        if (matchesShortcut(event, shortcut.key) && shortcut.run(api) !== false) {
          event.preventDefault()
          return
        }
  }

  // Copy and cut take the text (`@ana.lima`), not what the chips show ("Ana Lima").
  const onCopy = (event: ClipboardEvent<HTMLDivElement>, cut = false) => {
    const selection = readSelection(event.currentTarget)
    if (!selection || selection.start === selection.end) return
    event.preventDefault()
    event.clipboardData.setData('text/plain', textRef.current.slice(selection.start, selection.end))
    if (cut && editable) api.replace(selection, '')
  }

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!editable) return
    api.insertText(event.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n'))
  }

  const groups = toolbar ? plugins.flatMap((plugin) => (plugin.toolbar?.length ? [{ name: plugin.name, items: plugin.toolbar }] : [])) : []

  const lineHeight = size === 'small' ? 1.25 : 1.5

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
      {({ id: inputId, labelId, describedBy }) => (
        <div ref={wrapperRef} className="relative">
          <div
            className={cn(
              inputBoxVariants({ size, error }),
              'flex-col items-stretch gap-0 px-0',
              disabled && 'cursor-not-allowed opacity-60',
            )}
          >
            {groups.length > 0 && (
              <div
                role="toolbar"
                aria-label={toolbarLabel}
                aria-controls={inputId}
                className="flex flex-wrap items-center gap-0.5 border-b-2 border-input px-1.5 py-1"
              >
                {groups.map((group, index) => (
                  <Fragment key={group.name}>
                    {index > 0 && <span aria-hidden="true" className="mx-1 h-5 w-0.5 rounded-full bg-border" />}
                    {group.items.map((item) => (
                      <ToolButton key={item.key} item={item} api={api} disabled={!editable || !!item.disabled?.(api)} />
                    ))}
                  </Fragment>
                ))}
              </div>
            )}
            <div className="relative">
              {empty && placeholder && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none absolute top-2 right-3 left-3 truncate text-muted-foreground select-none',
                    size === 'small' && 'leading-5',
                  )}
                >
                  {placeholder}
                </span>
              )}
              <div
                ref={rootRef}
                id={inputId}
                role="textbox"
                aria-multiline="true"
                aria-labelledby={label !== undefined ? labelId : undefined}
                aria-describedby={describedBy}
                aria-invalid={error || undefined}
                aria-required={required || undefined}
                aria-disabled={disabled || undefined}
                aria-readonly={readOnly || undefined}
                aria-placeholder={placeholder}
                aria-autocomplete={plugins.some((plugin) => plugin.suggest) ? 'list' : undefined}
                aria-controls={listOpen ? listId : undefined}
                aria-activedescendant={listOpen && items[suggesting!.active] ? `${listId}-${suggesting!.active}` : undefined}
                contentEditable={editable ? 'plaintext-only' : false}
                suppressContentEditableWarning
                tabIndex={disabled ? -1 : 0}
                spellCheck
                onKeyDown={onKeyDown}
                onCopy={(event) => onCopy(event)}
                onCut={(event) => onCopy(event, true)}
                onPaste={onPaste}
                onFocus={() => {
                  draw(readSelection(rootRef.current!))
                  refreshSuggestions()
                  onFocus?.()
                }}
                onBlur={() => {
                  // Without the caret, the word that was being typed becomes a chip too.
                  draw(null)
                  setSuggesting(null)
                  onBlur?.()
                }}
                className={cn(
                  'overflow-y-auto px-3 py-2 break-words whitespace-pre-wrap outline-none',
                  size === 'small' ? 'leading-5' : 'leading-6',
                  disabled && 'cursor-not-allowed',
                )}
                style={{
                  minHeight: `calc(${rows * lineHeight}rem + 1rem)`,
                  maxHeight: maxRows ? `calc(${maxRows * lineHeight}rem + 1rem)` : undefined,
                }}
              />
            </div>
          </div>
          {listOpen && suggesting && suggester && (
            <div
              className="absolute z-30 w-72 max-w-[min(100%,calc(100vw-1rem))] rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md"
              style={{ top: suggesting.top, left: suggesting.left }}
            >
              {suggester.variants && suggester.variants.length > 0 && (
                <div role="radiogroup" aria-label="Variant" className="flex flex-wrap gap-1 border-b-2 border-border px-1 pt-0.5 pb-1.5">
                  {suggester.variants.map((variant, index) => (
                    <button
                      key={variant.key}
                      type="button"
                      role="radio"
                      aria-checked={index === suggesting.variant}
                      title={variant.title}
                      tabIndex={-1}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setSuggesting({ ...suggesting, variant: index })}
                      className={cn(
                        'cursor-pointer rounded-lg border-2 px-2 py-0.5 text-xs font-bold transition-colors',
                        index === suggesting.variant
                          ? 'border-primary bg-primary/15 text-primary-ink'
                          : 'border-border text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {variant.label}
                    </button>
                  ))}
                </div>
              )}
              <MenuList id={listId} aria-label={suggester.label} floating={false} className="border-0 p-0 shadow-none">
                {items.length === 0 ? (
                  <li className="px-2 py-1.5 text-sm text-muted-foreground">{suggester.emptyText}</li>
                ) : (
                  items.map((item, index) => (
                    <Fragment key={item.key}>
                      {item.group && item.group !== items[index - 1]?.group && (
                        <li
                          role="presentation"
                          className="sticky top-0 z-10 bg-popover px-2 pt-2 pb-1 text-[0.7rem] font-extrabold tracking-wide text-muted-foreground uppercase"
                        >
                          {item.group}
                        </li>
                      )}
                      <MenuItem
                        id={`${listId}-${index}`}
                        active={index === suggesting.active}
                        disabled={item.disabled}
                        icon={item.icon}
                        onSelect={() => choose(item)}
                        onMouseEnter={() => index !== suggesting.active && setSuggesting({ ...suggesting, active: index })}
                      >
                        <SuggestionLabel item={item} />
                      </MenuItem>
                    </Fragment>
                  ))
                )}
              </MenuList>
            </div>
          )}
          <span role="status" className="sr-only">
            {listOpen ? (items.length ? suggestionsText(items.length) : suggester?.emptyText) : ''}
          </span>
          {name !== undefined && <input type="hidden" name={name} value={value} />}
        </div>
      )}
    </Field>
  )
}

function SuggestionLabel({ item }: { item: SuggestionItem }): ReactNode {
  if (!item.description) return item.label
  return (
    <span className="flex min-w-0 items-baseline gap-2">
      <span className="truncate">{item.label}</span>
      <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{item.description}</span>
    </span>
  )
}

function ToolButton({ item, api, disabled }: { item: ToolbarItem; api: RichTextEditorApi; disabled: boolean }) {
  const name = item.shortcut ? `${item.label} (${shortcutText(item.shortcut)})` : item.label
  return (
    <Tooltip label={name} side="bottom" align="start">
      <button
        type="button"
        aria-label={name}
        aria-keyshortcuts={item.shortcut && ariaKeyShortcuts(item.shortcut)}
        disabled={disabled}
        // Keeps the focus (and the selection) in the text.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => item.run(api)}
        className={cn(TOOL, focusRing)}
      >
        {item.icon}
      </button>
    </Tooltip>
  )
}
