import { useRef } from 'react'
import { useControllableState } from '../../hooks/use-controllable-state'
import { cn } from '../../lib/utils'
import { Checkbox } from './checkbox'
import { TableCell, TableHeadCell } from './table'

export type TableSelectionOptions = {
  /** The rows on the screen, in order. */
  keys: readonly string[]
  /** Rows that cannot be selected. */
  disabledKeys?: readonly string[]
  selected?: readonly string[]
  defaultSelected?: readonly string[]
  onChange?: (selected: string[]) => void
}

const NONE: readonly string[] = []

/**
 * Selects the rows of a Table. Spread `row(key)` on the `<tr>`, `cell(key)` on its TableSelectCell and `head` on the
 * TableSelectHeadCell. Rows that are not in `keys`, such as those of other pages, keep their selection.
 */
export function useTableSelection({
  keys,
  disabledKeys = NONE,
  selected: controlled,
  defaultSelected = NONE,
  onChange,
}: TableSelectionOptions) {
  const [selected, setSelected] = useControllableState<readonly string[]>({
    value: controlled,
    defaultValue: defaultSelected,
    onChange: (next) => onChange?.([...next]),
  })
  // The last row pressed: Shift selects from it to the next one.
  const anchor = useRef<string>(undefined)
  const chosen = new Set(selected)
  const enabled = keys.filter((key) => !disabledKeys.includes(key))
  const count = enabled.filter((key) => chosen.has(key)).length

  const set = (rows: readonly string[], on: boolean) => {
    const next = new Set(selected)
    for (const key of rows) {
      if (on) next.add(key)
      else next.delete(key)
    }
    setSelected([...next])
  }

  return {
    selected,
    clear: () => setSelected([]),
    head: {
      checked: enabled.length > 0 && count === enabled.length,
      indeterminate: count > 0 && count < enabled.length,
      disabled: enabled.length === 0,
      onSelect: (on: boolean) => {
        anchor.current = undefined
        set(enabled, on)
      },
    },
    row: (key: string) => ({ 'data-selected': chosen.has(key) || undefined }),
    cell: (key: string) => ({
      checked: chosen.has(key),
      disabled: disabledKeys.includes(key),
      onSelect: (on: boolean, shift: boolean) => {
        const from = shift && anchor.current !== undefined ? enabled.indexOf(anchor.current) : -1
        const to = enabled.indexOf(key)
        anchor.current = key
        set(from === -1 ? [key] : enabled.slice(Math.min(from, to), Math.max(from, to) + 1), on)
      },
    }),
  }
}

type SelectProps = {
  /** Accessible name of the checkbox: "Select Salsa night", "Select all events". */
  label: string
  checked: boolean
  disabled?: boolean
  className?: string
}

/** The cell with the checkbox of a row. With Shift, it selects every row since the last one pressed. */
export function TableSelectCell({
  label,
  onSelect,
  className,
  ...props
}: SelectProps & { onSelect: (checked: boolean, shift: boolean) => void }) {
  return (
    // A press with Shift would also select the text of the rows. The checkbox stays above its larger press area, which is
    // its label: some browsers ignore a press with Shift on a label.
    <TableCell className={cn('w-0 pr-0! select-none', className)}>
      <Checkbox
        size="small"
        aria-label={label}
        className="z-1 has-disabled:opacity-50"
        onChange={(checked, event) => onSelect(checked, (event.nativeEvent as MouseEvent).shiftKey)}
        {...props}
      />
    </TableCell>
  )
}

/** The header with the checkbox that selects every row, or none. A dash when only some are selected. */
export function TableSelectHeadCell({
  label,
  onSelect,
  className,
  ...props
}: SelectProps & { indeterminate?: boolean; onSelect: (checked: boolean) => void }) {
  return (
    <TableHeadCell className={cn('w-0 pr-0!', className)}>
      <Checkbox size="small" aria-label={label} onChange={onSelect} {...props} />
    </TableHeadCell>
  )
}
