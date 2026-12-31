import { type FocusEvent, type KeyboardEvent, useId, useRef, useState } from 'react'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { Chip } from './chip'
import { bareInput, Field, type FieldOwnProps, inputBoxVariants } from './field'
import { CaretDownIcon, MagnifyingGlassIcon } from './icons'
import { MenuListStatus } from './menu-list'
import { conductCheck, nodeLabel, Tree, type TreeNode, walkTree } from './tree'

type TreeSelectBaseProps = FieldOwnProps & {
  nodes: readonly TreeNode[]
  placeholder?: string
  size?: 'small' | 'medium'
  /** A search field at the top of the panel: it keeps the matching nodes and their ancestors, opened. */
  searchable?: boolean
  searchLabel?: string
  noOptionsText?: string
  /** Opened when the panel opens. */
  defaultExpandedKeys?: readonly string[]
  /** Accessible name of the tree in the panel. */
  treeLabel?: string
  name?: string
  disabled?: boolean
  id?: string
  className?: string
}

export type SingleTreeSelectProps = TreeSelectBaseProps & {
  multiple?: false
  checkable?: false
  /** `''` shows the placeholder. */
  value: string
  onChange: (value: string) => void
}

export type MultipleTreeSelectProps = TreeSelectBaseProps & {
  /** Several nodes, shown as tags. */
  multiple: true
  /**
   * Checkboxes instead of selection: checking a parent checks its whole branch. The value has the checked leaves,
   * and the tags show a parent when its whole branch is checked.
   */
  checkable?: boolean
  value: readonly string[]
  onChange: (value: string[]) => void
  /** At most this many tags; the rest show as "+N". */
  maxTagCount?: number
}

export type TreeSelectProps = SingleTreeSelectProps | MultipleTreeSelectProps

/** The nodes whose label matches, with their ancestors (and the whole branch under a match). */
function filterTree(nodes: readonly TreeNode[], query: string): TreeNode[] {
  return nodes.flatMap((node) => {
    if (matchesAll(nodeLabel(node), query)) return [node]
    const children = filterTree(node.children ?? [], query)
    return children.length ? [{ ...node, children }] : []
  })
}

/**
 * A Select whose options are a tree. The panel has a Tree (with a search field if `searchable`); ↓, Enter or Space on
 * the field opens it and moves the focus into the tree, Esc closes it and comes back. With `multiple`, several nodes
 * as tags; with `checkable`, checkboxes that check whole branches.
 */
export function TreeSelect(props: TreeSelectProps) {
  const {
    label,
    hideLabel,
    helperText,
    error = false,
    required,
    fullWidth,
    nodes,
    placeholder,
    size = 'medium',
    searchable = false,
    searchLabel = 'Search',
    noOptionsText = 'No options',
    defaultExpandedKeys = [],
    treeLabel,
    name,
    disabled,
    id,
    className,
  } = props
  const multiple = props.multiple === true
  const checkable = props.multiple === true && props.checkable === true
  const values: readonly string[] = props.multiple ? props.value : props.value ? [props.value] : []
  const maxTagCount = props.multiple ? props.maxTagCount : undefined
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<readonly string[]>(defaultExpandedKeys)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const all = walkTree(nodes)
  const byKey = new Map(all.map(({ node }) => [node.key, node]))

  // Tags: with checkboxes, the top-most fully checked nodes; otherwise the values.
  const checkedSet = checkable ? conductCheck(nodes, values) : new Set(values)
  const tagKeys = checkable
    ? all.filter(({ node, parent }) => checkedSet.has(node.key) && !(parent && checkedSet.has(parent.key))).map(({ node }) => node.key)
    : [...values]
  const tags = tagKeys.flatMap((key) => (byKey.has(key) ? [byKey.get(key) as TreeNode] : []))
  const single = !multiple ? byKey.get(values[0] ?? '') : undefined

  const filtered = query.trim() ? filterTree(nodes, query) : nodes
  // While searching, every branch with a match is open.
  const shownExpanded = query.trim()
    ? walkTree(filtered)
        .filter(({ node }) => node.children?.length)
        .map(({ node }) => node.key)
    : expanded

  const close = (refocus: boolean) => {
    setOpen(false)
    setQuery('')
    if (refocus) buttonRef.current?.focus()
  }
  const onBlur = (event: FocusEvent) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) close(false)
  }
  const setValues = (next: string[]) => {
    if (props.multiple) props.onChange(next)
  }
  /** With checkboxes, the value keeps only the checked leaves. */
  const leaves = (keys: Iterable<string>) => [...keys].filter((key) => !byKey.get(key)?.children?.length)
  const remove = (key: string) => {
    if (!checkable) return setValues(values.filter((value) => value !== key))
    const node = byKey.get(key)
    const branch = new Set(node ? walkTree([node]).map(({ node: item }) => item.key) : [key])
    setValues(leaves(conductCheck(nodes, values)).filter((value) => !branch.has(value)))
  }
  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      setOpen(true)
    } else if (open && event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Backspace' && multiple && tags.length) {
      event.preventDefault()
      remove(tags[tags.length - 1].key)
    }
  }
  const onTreeKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    } else if (event.key === 'Tab') close(false)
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
      {({ id: buttonId, labelId, describedBy }) => (
        <div ref={rootRef} className="relative">
          <div
            className={cn(
              inputBoxVariants({ size, error }),
              multiple && 'flex-wrap gap-1.5 py-1',
              disabled && 'cursor-not-allowed opacity-60',
            )}
            onMouseDown={(event) => {
              if (!multiple || disabled || event.target !== event.currentTarget) return
              event.preventDefault()
              buttonRef.current?.focus()
              setOpen(!open)
            }}
          >
            {multiple && tags.length > 0 && (
              <ul className="contents m-0 list-none p-0">
                {tags.slice(0, maxTagCount ?? tags.length).map((node) => (
                  <li key={node.key} className="contents">
                    <Chip size="small" closeFocusable={false} onClose={disabled ? undefined : () => remove(node.key)}>
                      {nodeLabel(node)}
                    </Chip>
                  </li>
                ))}
                {maxTagCount !== undefined && tags.length > maxTagCount && (
                  <li className="contents">
                    <Chip size="small" className="text-muted-foreground">{`+${tags.length - maxTagCount}`}</Chip>
                  </li>
                )}
              </ul>
            )}
            <button
              ref={buttonRef}
              id={buttonId}
              type="button"
              role="combobox"
              aria-haspopup="tree"
              aria-expanded={open}
              aria-controls={panelId}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-invalid={error || undefined}
              aria-required={required || undefined}
              disabled={disabled}
              onClick={() => (open ? close(false) : setOpen(true))}
              onKeyDown={onButtonKeyDown}
              onBlur={onBlur}
              className={cn(bareInput, 'flex cursor-pointer items-center gap-2 pr-7 text-left', multiple && 'min-w-16 py-1.5')}
            >
              {multiple ? (
                tags.length > 0 ? (
                  <span className="sr-only">{tags.map(nodeLabel).join(', ')}</span>
                ) : (
                  <span className="min-w-0 flex-1 truncate text-muted-foreground">{placeholder ?? '\u00a0'}</span>
                )
              ) : (
                <span className={cn('min-w-0 flex-1 truncate', !single && 'text-muted-foreground')}>
                  {single ? nodeLabel(single) : (placeholder ?? '\u00a0')}
                </span>
              )}
            </button>
            <CaretDownIcon
              className={cn(
                'pointer-events-none absolute right-3 size-4 text-muted-foreground transition-transform motion-reduce:transition-none',
                open && 'rotate-180',
              )}
            />
            {name !== undefined && values.map((value) => <input key={value} type="hidden" name={name} value={value} />)}
          </div>
          {open && (
            <div
              id={panelId}
              onBlur={onBlur}
              className="absolute top-full left-0 z-30 mt-1 w-full rounded-xl border-2 border-border bg-popover p-1 text-popover-foreground shadow-md"
            >
              {searchable && (
                <div className="flex items-center gap-2 border-b-2 border-border px-2 pb-1">
                  <MagnifyingGlassIcon className="size-4 shrink-0 text-muted-foreground" />
                  <input
                    type="search"
                    aria-label={searchLabel}
                    autoFocus
                    autoComplete="off"
                    placeholder={searchLabel}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowDown') {
                        event.preventDefault()
                        rootRef.current?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus()
                      } else if (event.key === 'Escape') {
                        event.preventDefault()
                        close(true)
                      }
                    }}
                    className={cn(bareInput, 'h-9 text-sm [&::-webkit-search-cancel-button]:hidden')}
                  />
                </div>
              )}
              <div className="max-h-72 overflow-y-auto pt-1">
                {filtered.length === 0 ? (
                  // Screen readers hear it from the status below.
                  <p aria-hidden="true" className="m-0 px-2 py-1.5 text-sm text-muted-foreground">
                    {noOptionsText}
                  </p>
                ) : (
                  <Tree
                    nodes={filtered}
                    label={treeLabel ?? (typeof label === 'string' ? label : undefined)}
                    autoFocus={!searchable}
                    highlight={query}
                    size={size}
                    expandedKeys={shownExpanded}
                    onExpand={(keys) => !query.trim() && setExpanded(keys)}
                    selectable={!checkable}
                    multiple={multiple}
                    selectedKeys={checkable ? undefined : values}
                    onSelect={(keys, node) => {
                      if (props.multiple) props.onChange(keys)
                      else {
                        props.onChange(node.key)
                        close(true)
                      }
                    }}
                    checkable={checkable}
                    checkedKeys={checkable ? [...checkedSet] : undefined}
                    onCheck={(keys) => setValues(leaves(keys))}
                    onKeyDown={onTreeKeyDown}
                  />
                )}
              </div>
            </div>
          )}
          {searchable && <MenuListStatus>{open && filtered.length === 0 ? noOptionsText : ''}</MenuListStatus>}
        </div>
      )}
    </Field>
  )
}

export type { TreeNode } from './tree'
