import { type KeyboardEvent, type ReactNode, useEffect, useId, useState } from 'react'
import { formatHotkey } from '../../hooks/use-hotkey'
import { matchesAll } from '../../lib/match-ranges'
import { Highlight } from './highlight'
import { MagnifyingGlassIcon } from './icons'
import { Kbd } from './kbd'
import { MenuItem, MenuList, MenuListStatus } from './menu-list'
import { Modal } from './modal'

export type Command = {
  id: string
  label: string
  /** Title the command is listed under. Commands of a group should be next to each other. */
  group?: string
  icon?: ReactNode
  /** Other words that find it, e.g. "preferences" for Settings. */
  keywords?: string
  /** Shows its shortcut, e.g. `mod+n`. Set it up with `useHotkey`. */
  shortcut?: string
  disabled?: boolean
  onSelect: () => void
}

export type CommandPaletteProps = {
  open: boolean
  onClose: () => void
  commands: readonly Command[]
  /** Accessible name of the window and its search field. */
  label?: string
  placeholder?: string
  noResultsText?: string
  /** Called as the user types, e.g. to load matching events. */
  onQueryChange?: (query: string) => void
}

/** The commands in runs of the same group, each with its place in the whole list. */
function grouped(commands: readonly Command[]) {
  const groups: { name: string | undefined; items: { command: Command; index: number }[] }[] = []
  commands.forEach((command, index) => {
    if (groups.length === 0 || groups[groups.length - 1].name !== command.group) groups.push({ name: command.group, items: [] })
    groups[groups.length - 1].items.push({ command, index })
  })
  return groups
}

function Palette({
  onClose,
  commands,
  label,
  placeholder,
  noResultsText,
  onQueryChange,
}: Required<Omit<CommandPaletteProps, 'open' | 'onQueryChange'>> & Pick<CommandPaletteProps, 'onQueryChange'>) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const shown = commands.filter((c) => !query.trim() || matchesAll(`${c.label} ${c.group ?? ''} ${c.keywords ?? ''}`, query))
  // Never on a disabled command, and still on one when the list gets shorter.
  const usable = shown.flatMap((command, index) => (command.disabled ? [] : [index]))
  const current = usable.includes(active) ? active : (usable[0] ?? -1)
  const activeId = current >= 0 ? `${id}-${current}` : undefined

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  const run = (command: Command) => {
    onClose()
    command.onSelect()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0) {
      event.preventDefault()
      if (usable.length > 0) setActive(usable[(usable.indexOf(current) + step + usable.length) % usable.length])
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (current >= 0) run(shown[current])
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-popover text-popover-foreground shadow-md">
      <div className="flex items-center gap-2 border-b-2 border-border px-4">
        <MagnifyingGlassIcon className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            onQueryChange?.(event.target.value)
          }}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
        <Kbd aria-hidden="true" size="small">
          Esc
        </Kbd>
      </div>
      {shown.length === 0 && (
        <p aria-hidden="true" className="m-0 px-4 py-8 text-center text-sm text-muted-foreground">
          {noResultsText}
        </p>
      )}
      <MenuList
        id={`${id}-list`}
        aria-label={label}
        floating={false}
        className="max-h-[min(24rem,60dvh)] rounded-none border-0 p-2 shadow-none empty:hidden"
      >
        {grouped(shown).map(({ name, items }) => {
          const options = items.map(({ command, index }) => (
            <MenuItem
              key={command.id}
              id={`${id}-${index}`}
              active={index === current}
              disabled={command.disabled}
              icon={command.icon}
              // Not on enter: the list also moves under a pointer that is still, when the arrows scroll it.
              onMouseMove={() => !command.disabled && setActive(index)}
              onSelect={() => run(command)}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="truncate">
                  <Highlight text={command.label} query={query} />
                </span>
                {command.shortcut && <Kbd size="small">{formatHotkey(command.shortcut)}</Kbd>}
              </span>
            </MenuItem>
          ))
          if (name === undefined) return options
          return (
            <li key={items[0].index} role="group" aria-label={name}>
              <p aria-hidden="true" className="m-0 px-2 pt-2 pb-1 text-xs font-extrabold tracking-wider text-muted-foreground uppercase">
                {name}
              </p>
              <ul role="none" className="m-0 list-none p-0">
                {options}
              </ul>
            </li>
          )
        })}
      </MenuList>
      <MenuListStatus>{shown.length === 0 ? noResultsText : ''}</MenuListStatus>
    </div>
  )
}

/**
 * A search window over the page that goes anywhere and does anything: type, move with the arrows, Enter runs. Open it
 * with a button and a shortcut: `useHotkey('mod+k', …)`.
 */
export function CommandPalette({
  open,
  onClose,
  commands,
  label = 'Search',
  placeholder = 'Search…',
  noResultsText = 'No results',
  onQueryChange,
}: CommandPaletteProps) {
  return (
    // Near the top, so the field stays in place while the list below it changes.
    <Modal open={open} onClose={onClose} label={label} className="mt-[10vh] mb-auto w-full">
      <Palette
        onClose={onClose}
        commands={commands}
        label={label}
        placeholder={placeholder}
        noResultsText={noResultsText}
        onQueryChange={onQueryChange}
      />
    </Modal>
  )
}
