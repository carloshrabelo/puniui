import { createContext, type ReactNode, useContext, useId } from 'react'
import { cn } from '../../lib/utils'

const ChevronIcon = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.25}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 9l7 7 7-7" />
  </svg>
)

/** Inside a group: the shared name (for `exclusive`) and that the frame belongs to the group. */
const AccordionGroupContext = createContext<{ name?: string } | null>(null)

export type AccordionProps = {
  /** The always-visible header, a button that opens and closes the panel. */
  summary: ReactNode
  /** Extra text after the summary, e.g. a count. */
  secondary?: ReactNode
  children: ReactNode
  /** Open when it first shows. */
  defaultExpanded?: boolean
  /** Open or closed, when you keep the state yourself (with `onChange`). */
  expanded?: boolean
  onChange?: (expanded: boolean) => void
  disabled?: boolean
  /** Accordions with the same `name` close each other (only one open). A group with `exclusive` sets it. */
  name?: string
  className?: string
}

/**
 * A header that shows and hides a panel. Built on `<details>`/`<summary>`, so it works without JavaScript, the browser
 * finds text in closed panels, and keyboard and screen readers know it.
 */
export function Accordion({
  summary,
  secondary,
  children,
  defaultExpanded,
  expanded,
  onChange,
  disabled = false,
  name,
  className,
}: AccordionProps) {
  const group = useContext(AccordionGroupContext)
  return (
    <details
      name={name ?? group?.name}
      open={expanded ?? defaultExpanded}
      onToggle={(event) => {
        const open = event.currentTarget.open
        if (open !== expanded) onChange?.(open)
      }}
      className={cn(
        'group/accordion bg-card text-card-foreground',
        // Opening and closing slide the panel's height (0 ↔ auto) and fade it. Where the browser lacks
        // `interpolate-size` or `::details-content`, the panel just opens and closes at once.
        '[interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-y-clip [&::details-content]:opacity-0',
        '[&::details-content]:[transition:height_200ms_ease-out,opacity_200ms_ease-out,content-visibility_200ms_allow-discrete]',
        'open:[&::details-content]:h-auto open:[&::details-content]:opacity-100 motion-reduce:[&::details-content]:transition-none',
        group ? 'not-last:border-b-2 not-last:border-border' : 'rounded-2xl border-2 border-b-4 border-border',
        className,
      )}
    >
      <summary
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(event) => disabled && event.preventDefault()}
        className={cn(
          'flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 font-bold select-none [&::-webkit-details-marker]:hidden',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
          group ? 'group-first/accordion:rounded-t-2xl' : 'rounded-2xl group-open/accordion:rounded-b-none',
          disabled ? 'cursor-not-allowed opacity-60' : 'hover:bg-accent',
        )}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        {secondary !== undefined && <span className="shrink-0 text-sm font-semibold text-muted-foreground">{secondary}</span>}
        <ChevronIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-open/accordion:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="px-4 pt-1 pb-4 text-sm">{children}</div>
    </details>
  )
}

export type AccordionGroupProps = {
  children: ReactNode
  /** Only one panel open at a time: opening one closes the others. */
  exclusive?: boolean
  className?: string
}

/** Accordions joined in one frame, with a line between them. */
export function AccordionGroup({ children, exclusive = false, className }: AccordionGroupProps) {
  const autoName = useId()
  return (
    <AccordionGroupContext value={{ name: exclusive ? autoName : undefined }}>
      <div className={cn('overflow-hidden rounded-2xl border-2 border-b-4 border-border', className)}>{children}</div>
    </AccordionGroupContext>
  )
}
