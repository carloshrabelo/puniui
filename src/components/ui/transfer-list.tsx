import { useState } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './button'
import { VisuallyHidden } from './visually-hidden'
import { Checkbox } from './checkbox'
import { CaretDoubleLeftIcon, CaretDoubleRightIcon, CaretLeftIcon, CaretRightIcon } from './icons'

export type TransferItem = { value: string; label: string }

export type TransferListProps = {
  items: readonly TransferItem[]
  /** Values of the items in the right list. The others are in the left list, in the order of `items`. */
  chosen: readonly string[]
  onChange: (chosen: string[]) => void
  leftTitle?: string
  rightTitle?: string
  labels?: { moveAllRight?: string; moveRight?: string; moveLeft?: string; moveAllLeft?: string; selectAll?: string }
  /** What screen readers hear after a move, e.g. "2 items moved to Chosen". */
  movedText?: (count: number, to: string) => string
  className?: string
}

const defaultLabels = {
  moveAllRight: 'Move all right',
  moveRight: 'Move selected right',
  moveLeft: 'Move selected left',
  moveAllLeft: 'Move all left',
  selectAll: 'Select all',
}

/** Two lists side by side: check items and move them from one to the other with the buttons between them. */
export function TransferList({
  items,
  chosen,
  onChange,
  leftTitle = 'Choices',
  rightTitle = 'Chosen',
  labels,
  movedText = (count, to) => `${count} ${count === 1 ? 'item' : 'items'} moved to ${to}`,
  className,
}: TransferListProps) {
  // The last move, read by screen readers from a polite live region: the buttons give no other sign that it worked.
  const [announcement, setAnnouncement] = useState('')
  const text = { ...defaultLabels, ...labels }
  const [checked, setChecked] = useState<string[]>([])
  const left = items.filter((item) => !chosen.includes(item.value))
  const right = items.filter((item) => chosen.includes(item.value))
  const checkedIn = (list: TransferItem[]) => list.filter((item) => checked.includes(item.value)).map((item) => item.value)

  const move = (values: string[], toRight: boolean) => {
    onChange(
      toRight
        ? items.map((i) => i.value).filter((v) => chosen.includes(v) || values.includes(v))
        : chosen.filter((v) => !values.includes(v)),
    )
    setChecked((current) => current.filter((v) => !values.includes(v)))
    setAnnouncement(movedText(values.length, toRight ? rightTitle : leftTitle))
  }
  const toggle = (value: string) =>
    setChecked((current) => (current.includes(value) ? current.filter((v) => v !== value) : [...current, value]))

  const list = (title: string, entries: TransferItem[]) => {
    const on = checkedIn(entries)
    const all = entries.length > 0 && on.length === entries.length
    return (
      <section aria-label={title} className="flex w-56 flex-col overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-card">
        <header className="flex items-center gap-3 border-b-2 border-border px-3 py-1">
          <Checkbox
            aria-label={`${text.selectAll}: ${title}`}
            checked={all}
            indeterminate={on.length > 0 && !all}
            disabled={entries.length === 0}
            onChange={() =>
              setChecked((current) =>
                all ? current.filter((v) => !on.includes(v)) : [...new Set([...current, ...entries.map((e) => e.value)])],
              )
            }
          />
          <div className="flex min-h-11 flex-col justify-center">
            <h3 className="m-0 font-sans text-sm font-bold">{title}</h3>
            <p className="m-0 text-xs text-muted-foreground">
              {on.length}/{entries.length} selected
            </p>
          </div>
        </header>
        <ul className="m-0 h-56 list-none overflow-y-auto p-1">
          {entries.map((item) => (
            <li key={item.value}>
              <Checkbox
                label={item.label}
                checked={checked.includes(item.value)}
                onChange={() => toggle(item.value)}
                className="w-full rounded-xl px-2 hover:bg-accent"
              />
            </li>
          ))}
        </ul>
      </section>
    )
  }

  const button = 'size-9'
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      {list(leftTitle, left)}
      <div className="flex flex-col gap-2">
        <IconButton
          variant="tool"
          className={button}
          label={text.moveAllRight}
          icon={<CaretDoubleRightIcon className="size-4" />}
          disabled={left.length === 0}
          onClick={() =>
            move(
              left.map((i) => i.value),
              true,
            )
          }
        />
        <IconButton
          variant="tool"
          className={button}
          label={text.moveRight}
          icon={<CaretRightIcon className="size-4" />}
          disabled={checkedIn(left).length === 0}
          onClick={() => move(checkedIn(left), true)}
        />
        <IconButton
          variant="tool"
          className={button}
          label={text.moveLeft}
          icon={<CaretLeftIcon className="size-4" />}
          disabled={checkedIn(right).length === 0}
          onClick={() => move(checkedIn(right), false)}
        />
        <IconButton
          variant="tool"
          className={button}
          label={text.moveAllLeft}
          icon={<CaretDoubleLeftIcon className="size-4" />}
          disabled={right.length === 0}
          onClick={() =>
            move(
              right.map((i) => i.value),
              false,
            )
          }
        />
      </div>
      {list(rightTitle, right)}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  )
}
