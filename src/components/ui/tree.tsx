import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { Highlight } from './highlight'
import { CaretRightIcon, CheckIcon, MinusIcon } from './icons'

export type TreeNode = {
  /** Unique among all the nodes. */
  key: string
  title: ReactNode
  /** Plain text of the title, for typeahead and search. Defaults to `title` when it is a string. */
  label?: string
  icon?: ReactNode
  children?: readonly TreeNode[]
  /** Has no children to load (with `loadData`, nodes without `children` are expandable until loaded). */
  isLeaf?: boolean
  disabled?: boolean
  /** Can be selected but not checked. */
  disableCheckbox?: boolean
}

/** Plain text of a node, for typeahead and search. */
export const nodeLabel = (node: TreeNode) => node.label ?? (typeof node.title === 'string' ? node.title : node.key)

/** Every node of a tree, depth first, with its parent. */
export function walkTree(nodes: readonly TreeNode[], parent: TreeNode | null = null): { node: TreeNode; parent: TreeNode | null }[] {
  return nodes.flatMap((node) => [{ node, parent }, ...walkTree(node.children ?? [], node)])
}

const descendants = (node: TreeNode): TreeNode[] => (node.children ?? []).flatMap((child) => [child, ...descendants(child)])
const checkableNode = (node: TreeNode) => !node.disabled && !node.disableCheckbox

/**
 * Completes a set of checked keys the way the tree shows it: a checked node checks all its descendants, and a parent
 * whose checkable children are all checked is checked too.
 */
export function conductCheck(nodes: readonly TreeNode[], keys: Iterable<string>): Set<string> {
  const checked = new Set(keys)
  for (const { node } of walkTree(nodes)) {
    if (checked.has(node.key)) for (const child of descendants(node)) if (checkableNode(child)) checked.add(child.key)
  }
  const settle = (node: TreeNode): void => {
    const children = (node.children ?? []).filter(checkableNode)
    children.forEach(settle)
    if (children.length === 0) return
    if (children.every((child) => checked.has(child.key))) checked.add(node.key)
    else checked.delete(node.key)
  }
  nodes.forEach(settle)
  return checked
}

/** Whether a node is checked, half checked (some descendants) or not, given the conducted set. */
function checkState(node: TreeNode, checked: Set<string>): boolean | 'mixed' {
  if (checked.has(node.key)) return true
  return descendants(node).some((child) => checked.has(child.key)) ? 'mixed' : false
}

/** Controlled when `value` is given, otherwise keeps its own state. */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value ?? own
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

export type TreeProps = {
  nodes: readonly TreeNode[]
  /** Accessible name of the tree. */
  label?: string
  labelledBy?: string
  expandedKeys?: readonly string[]
  defaultExpandedKeys?: readonly string[]
  onExpand?: (keys: string[]) => void
  /** Clicking or Enter selects a node (default). Turn it off for a tree that only expands, or only checks. */
  selectable?: boolean
  /** Several selected nodes: a click toggles one. */
  multiple?: boolean
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  onSelect?: (keys: string[], node: TreeNode) => void
  /** A checkbox on each node; checking a parent checks its descendants, and a partly checked parent shows a dash. */
  checkable?: boolean
  checkedKeys?: readonly string[]
  defaultCheckedKeys?: readonly string[]
  /** All the checked keys, parents included. */
  onCheck?: (keys: string[], node: TreeNode) => void
  /** Loads the children of a node the first time it opens; add them to `nodes`. */
  loadData?: (node: TreeNode) => Promise<void>
  /** Highlights this text in the titles (TreeSelect's search). */
  highlight?: string
  /** Guides that show the nesting. */
  showLine?: boolean
  size?: 'small' | 'medium'
  /** Takes the focus when it mounts, on the selected node or the first one. */
  autoFocus?: boolean
  /** Called on Escape and Tab, e.g. to close a popup. */
  onKeyDown?: (event: KeyboardEvent<HTMLUListElement>) => void
  className?: string
}

/** How long typed letters add up to one search. */
const TYPEAHEAD_MS = 600

type Row = { node: TreeNode; level: number; parent: TreeNode | null; posinset: number; setsize: number }

/**
 * A hierarchy that opens and closes, like folders. Follows the WAI-ARIA tree pattern: one Tab stop, ↑/↓ move, → opens
 * or goes to the first child, ← closes or goes to the parent, Home/End, typing a name jumps to it, Enter selects, Space
 * checks (or selects), `*` opens the siblings.
 */
export function Tree({
  nodes,
  label,
  labelledBy,
  expandedKeys,
  defaultExpandedKeys = [],
  onExpand,
  selectable = true,
  multiple = false,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelect,
  checkable = false,
  checkedKeys,
  defaultCheckedKeys = [],
  onCheck,
  loadData,
  highlight,
  showLine = false,
  size = 'medium',
  autoFocus = false,
  onKeyDown: onOuterKeyDown,
  className,
}: TreeProps) {
  const [expanded, setExpanded] = useControllable<readonly string[]>(expandedKeys, defaultExpandedKeys, (keys) => onExpand?.([...keys]))
  const [selected, setSelected] = useControllable<readonly string[]>(selectedKeys, defaultSelectedKeys)
  const [checkedList, setCheckedList] = useControllable<readonly string[]>(checkedKeys, defaultCheckedKeys)
  const [loading, setLoading] = useState<ReadonlySet<string>>(new Set())
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set())
  const [focused, setFocused] = useState<string | null>(null)
  const typed = useRef({ text: '', at: 0 })
  const listRef = useRef<HTMLUListElement>(null)
  const checked = conductCheck(nodes, checkedList)

  const expandable = (node: TreeNode) =>
    (node.children?.length ?? 0) > 0 || (loadData !== undefined && !node.isLeaf && node.children === undefined && !loaded.has(node.key))

  // The visible rows, in order.
  const rows: Row[] = []
  const add = (list: readonly TreeNode[], level: number, parent: TreeNode | null) =>
    list.forEach((node, index) => {
      rows.push({ node, level, parent, posinset: index + 1, setsize: list.length })
      if (expanded.includes(node.key) && node.children) add(node.children, level + 1, node)
    })
  add(nodes, 1, null)

  // The Tab stop: the focused row if still visible, else the first selected, else the first row.
  const tabStop = rows.find((row) => row.node.key === focused) ?? rows.find((row) => selected.includes(row.node.key)) ?? rows[0]

  const focusRow = (key: string) => {
    setFocused(key)
    listRef.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.focus()
  }
  useEffect(() => {
    if (autoFocus && tabStop) focusRow(tabStop.node.key)
    // Only when it mounts.
  }, [])

  const toggleExpand = async (node: TreeNode, open = !expanded.includes(node.key)) => {
    if (!expandable(node) && open) return
    setExpanded(open ? [...expanded, node.key] : expanded.filter((key) => key !== node.key))
    if (open && loadData && node.children === undefined && !node.isLeaf && !loaded.has(node.key)) {
      setLoading((current) => new Set(current).add(node.key))
      try {
        await loadData(node)
      } finally {
        setLoading((current) => {
          const next = new Set(current)
          next.delete(node.key)
          return next
        })
        setLoaded((current) => new Set(current).add(node.key))
      }
    }
  }
  const select = (node: TreeNode) => {
    if (!selectable || node.disabled) return
    const next = multiple
      ? selected.includes(node.key)
        ? selected.filter((key) => key !== node.key)
        : [...selected, node.key]
      : [node.key]
    setSelected(next)
    onSelect?.(next, node)
  }
  const ancestorsOf = (key: string): string[] => {
    const parents = new Map(walkTree(nodes).map(({ node, parent }) => [node.key, parent?.key ?? null]))
    const chain: string[] = []
    for (let at = parents.get(key); at; at = parents.get(at)) chain.push(at)
    return chain
  }
  const check = (node: TreeNode) => {
    if (!checkable || !checkableNode(node)) return
    const next = new Set(checked)
    const turnOn = checkState(node, checked) !== true
    for (const item of [node, ...descendants(node)]) {
      if (!checkableNode(item)) continue
      if (turnOn) next.add(item.key)
      else next.delete(item.key)
    }
    // Unchecking a node unchecks its ancestors; conducting then checks the parents whose children are all checked.
    if (!turnOn) for (const key of ancestorsOf(node.key)) next.delete(key)
    const keys = [...conductCheck(nodes, next)]
    setCheckedList(keys)
    onCheck?.(keys, node)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const index = rows.findIndex((row) => row.node.key === (focused ?? tabStop?.node.key))
    const row = rows[index]
    if (!row) return
    const { node } = row
    const handled = () => event.preventDefault()
    const open = expanded.includes(node.key)
    switch (event.key) {
      case 'ArrowDown':
        handled()
        if (rows[index + 1]) focusRow(rows[index + 1].node.key)
        return
      case 'ArrowUp':
        handled()
        if (rows[index - 1]) focusRow(rows[index - 1].node.key)
        return
      case 'ArrowRight':
        handled()
        if (expandable(node) && !open) void toggleExpand(node, true)
        else if (open && rows[index + 1]?.parent === node) focusRow(rows[index + 1].node.key)
        return
      case 'ArrowLeft':
        handled()
        if (open) void toggleExpand(node, false)
        else if (row.parent) focusRow(row.parent.key)
        return
      case 'Home':
        handled()
        focusRow(rows[0].node.key)
        return
      case 'End':
        handled()
        focusRow(rows[rows.length - 1].node.key)
        return
      case 'Enter':
        handled()
        if (selectable) select(node)
        else if (checkable) check(node)
        else void toggleExpand(node)
        return
      case ' ':
        handled()
        if (checkable) check(node)
        else if (selectable) select(node)
        else void toggleExpand(node)
        return
      case '*': {
        handled()
        const siblings = rows.filter((other) => other.parent === row.parent && expandable(other.node)).map((other) => other.node.key)
        setExpanded([...new Set([...expanded, ...siblings])])
        return
      }
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < TYPEAHEAD_MS ? typed.current.text : '') + event.key.toLowerCase(), at: now }
      // From the row after the focused one, wrapping around.
      const ordered = [...rows.slice(index + 1), ...rows.slice(0, index + 1)]
      const found =
        typed.current.text.length > 1
          ? [row, ...ordered].find((other) => nodeLabel(other.node).toLowerCase().startsWith(typed.current.text))
          : ordered.find((other) => nodeLabel(other.node).toLowerCase().startsWith(typed.current.text))
      if (found) focusRow(found.node.key)
      return
    }
    onOuterKeyDown?.(event)
  }

  const indent = size === 'small' ? 16 : 20
  return (
    <ul
      ref={listRef}
      role="tree"
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-multiselectable={(selectable && multiple) || checkable || undefined}
      onKeyDown={onKeyDown}
      className={cn('m-0 list-none p-0 text-sm', className)}
    >
      {rows.map((row) => {
        const { node, level } = row
        const isOpen = expanded.includes(node.key)
        const canOpen = expandable(node)
        const isSelected = selectable && selected.includes(node.key)
        const state = checkable ? checkState(node, checked) : undefined
        const busy = loading.has(node.key)
        return (
          <li
            key={node.key}
            role="treeitem"
            data-key={node.key}
            aria-level={level}
            aria-posinset={row.posinset}
            aria-setsize={row.setsize}
            aria-expanded={canOpen ? isOpen : undefined}
            aria-selected={selectable && !checkable ? isSelected : undefined}
            aria-checked={state}
            aria-disabled={node.disabled || undefined}
            aria-busy={busy || undefined}
            tabIndex={row === tabStop ? 0 : -1}
            onFocus={(event) => event.target === event.currentTarget && setFocused(node.key)}
            onClick={(event) => {
              event.stopPropagation()
              focusRow(node.key)
              if (node.disabled) return
              if (selectable) select(node)
              else if (checkable) check(node)
              else void toggleExpand(node)
            }}
            className={cn(
              'relative flex cursor-pointer items-center gap-1.5 rounded-lg pr-2 outline-none select-none',
              size === 'small' ? 'min-h-7' : 'min-h-9',
              'hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              isSelected && 'bg-primary/12 font-bold text-primary-ink hover:bg-primary/18',
              node.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent',
            )}
            style={{ paddingLeft: (level - 1) * indent + 4 }}
          >
            {showLine &&
              Array.from({ length: level - 1 }, (_, depth) => (
                <span
                  key={depth}
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-0.5 bg-border"
                  style={{ left: depth * indent + 4 + 11 }}
                />
              ))}
            <span
              aria-hidden="true"
              onClick={(event) => {
                // The caret only opens and closes.
                event.stopPropagation()
                focusRow(node.key)
                void toggleExpand(node)
              }}
              className={cn(
                'inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground',
                canOpen && 'hover:bg-muted hover:text-foreground',
              )}
            >
              {busy ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
              ) : (
                canOpen && (
                  <CaretRightIcon className={cn('size-4 transition-transform motion-reduce:transition-none', isOpen && 'rotate-90')} />
                )
              )}
            </span>
            {checkable && (
              <span
                aria-hidden="true"
                onClick={(event) => {
                  event.stopPropagation()
                  focusRow(node.key)
                  check(node)
                }}
                className={cn(
                  'inline-flex size-4.5 shrink-0 items-center justify-center rounded-md border-2 transition-colors motion-reduce:transition-none',
                  state ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card',
                  !checkableNode(node) && 'opacity-50',
                )}
              >
                {state === true && <CheckIcon className="size-3" />}
                {state === 'mixed' && <MinusIcon className="size-3" />}
              </span>
            )}
            {node.icon && (
              <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground">
                {node.icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate py-1">
              {highlight && typeof node.title === 'string' ? <Highlight text={node.title} query={highlight} /> : node.title}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
