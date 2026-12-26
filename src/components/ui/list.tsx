import { type ComponentProps, type HTMLAttributes, type ReactNode, useId } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'

export type ListProps = HTMLAttributes<HTMLUListElement> & {
  /** Less vertical padding in the items. */
  dense?: boolean
  /** A title above the items (`ListSubheader`), also the list's accessible name. */
  subheader?: ReactNode
  /** Inside a card frame. */
  framed?: boolean
}

/** A vertical list of items. Put ListItem, ListItemButton and Divider inside. */
export function List({ dense = false, subheader, framed = false, className, children, ...props }: ListProps) {
  const subheaderId = useId()
  return (
    <div
      className={cn(framed && 'overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-card p-1 text-card-foreground', className)}
    >
      {subheader !== undefined && <ListSubheader id={subheaderId}>{subheader}</ListSubheader>}
      <ul
        aria-labelledby={subheader !== undefined ? subheaderId : undefined}
        data-dense={dense || undefined}
        className="group/list m-0 flex list-none flex-col p-0"
        {...props}
      >
        {children}
      </ul>
    </div>
  )
}

/** A small uppercase title over a group of items. */
export function ListSubheader({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} className={cn('m-0 px-3 pt-2 pb-1 text-xs font-extrabold tracking-wider text-muted-foreground uppercase', className)}>
      {children}
    </p>
  )
}

type ItemContentProps = {
  /** An icon or an Avatar before the text. */
  start?: ReactNode
  primary: ReactNode
  /** A second line, smaller and muted. */
  secondary?: ReactNode
  /** Something after the text: a number, a switch, an icon button. */
  end?: ReactNode
}

function ItemContent({ start, primary, secondary, end }: ItemContentProps) {
  return (
    <>
      {start && <span className="inline-flex size-10 shrink-0 items-center justify-center text-muted-foreground">{start}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{primary}</span>
        {secondary && <span className="truncate text-sm text-muted-foreground">{secondary}</span>}
      </span>
      {end && <span className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground">{end}</span>}
    </>
  )
}

const itemClasses = 'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left group-data-dense/list:py-1'

export type ListItemProps = ItemContentProps & { className?: string }

/** A row of text, with an optional icon or avatar before it and something after it. */
export function ListItem({ className, ...content }: ListItemProps) {
  return (
    <li className={cn(itemClasses, 'min-h-14 group-data-dense/list:min-h-11', className)}>
      <ItemContent {...content} />
    </li>
  )
}

export type ListItemButtonProps = ItemContentProps &
  Omit<ComponentProps<'button'>, 'children'> & {
    /** The current item: light primary, like the side navigation (`aria-current`). */
    selected?: boolean
  }

/** A row that does something when clicked, e.g. opens a detail. */
export function ListItemButton({
  start,
  primary,
  secondary,
  end,
  selected = false,
  className,
  type = 'button',
  ...props
}: ListItemButtonProps) {
  return (
    <li>
      <button
        type={type}
        aria-current={selected || undefined}
        className={cn(
          itemClasses,
          'min-h-14 cursor-pointer transition-colors group-data-dense/list:min-h-11 disabled:cursor-not-allowed disabled:opacity-60',
          focusRing,
          selected ? 'bg-primary/10 text-primary-ink' : 'hover:bg-accent',
          className,
        )}
        {...props}
      >
        <ItemContent start={start} primary={primary} secondary={secondary} end={end} />
      </button>
    </li>
  )
}
