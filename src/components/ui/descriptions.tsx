import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import type { Responsive } from './stack'

type Columns = 1 | 2 | 3 | 4

// Written out in full so Tailwind finds the classes.
const columnClasses = {
  base: { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' },
  sm: { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' },
  md: { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' },
  lg: { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' },
  xl: { 1: 'xl:grid-cols-1', 2: 'xl:grid-cols-2', 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4' },
} as const

const spanClasses = { 1: '', 2: 'sm:col-span-2', 3: 'sm:col-span-3', 4: 'sm:col-span-4', all: 'col-span-full' } as const

export type DescriptionItem = {
  label: ReactNode
  children: ReactNode
  /** Columns the item takes from `sm` up (on phones every item takes one row), or `all` for the whole row. */
  span?: keyof typeof spanClasses
  key?: string
}

export type DescriptionsProps = {
  items: readonly DescriptionItem[]
  /** A heading over the list. */
  title?: ReactNode
  /** Next to the title, e.g. an edit button. */
  extra?: ReactNode
  /** Items per row, optionally per breakpoint: `{ base: 1, sm: 2, lg: 3 }`. */
  column?: Responsive<Columns>
  /** Lines around and between the items, with the labels on a muted background. */
  bordered?: boolean
  /** `horizontal`: label beside the value. `vertical`: label above it. */
  layout?: 'horizontal' | 'vertical'
  size?: 'small' | 'medium'
  className?: string
}

function columns(value: Responsive<Columns>) {
  if (typeof value === 'number') return columnClasses.base[value]
  return (Object.keys(value) as (keyof typeof columnClasses)[]).map((bp) => {
    const n = value[bp]
    return n ? columnClasses[bp][n] : ''
  })
}

/** Read-only details as label and value pairs, e.g. the facts of an event. A `<dl>`, so screen readers pair them. */
export function Descriptions({
  items,
  title,
  extra,
  column = { base: 1, sm: 2, lg: 3 },
  bordered = false,
  layout = 'horizontal',
  size = 'medium',
  className,
}: DescriptionsProps) {
  const vertical = layout === 'vertical'
  const pad = size === 'small' ? 'px-3 py-1.5' : 'px-4 py-2.5'
  return (
    <section className={cn('flex flex-col gap-3', className)}>
      {(title !== undefined || extra !== undefined) && (
        <div className="flex items-center justify-between gap-3">
          {title !== undefined && <h3 className="m-0 text-lg font-semibold">{title}</h3>}
          {extra !== undefined && <div className="shrink-0">{extra}</div>}
        </div>
      )}
      <div className={cn(bordered && 'overflow-hidden rounded-2xl border-2 border-border bg-card')}>
        <dl
          className={cn(
            'm-0 grid',
            columns(column),
            // Every item draws its right and bottom line; the negative margin hides those of the last column and row.
            bordered ? '-mr-0.5 -mb-0.5' : size === 'small' ? 'gap-x-6 gap-y-2' : 'gap-x-8 gap-y-3',
          )}
        >
          {items.map((item, index) => (
            <div
              key={item.key ?? index}
              className={cn(
                'flex min-w-0',
                spanClasses[item.span ?? 1],
                vertical ? 'flex-col' : 'flex-row',
                bordered ? 'border-r-2 border-b-2 border-border' : vertical ? 'gap-0.5' : 'gap-2',
              )}
            >
              <dt
                className={cn(
                  'm-0 shrink-0 text-sm',
                  bordered
                    ? [
                        pad,
                        'bg-muted font-bold text-foreground',
                        vertical ? 'border-b-2 border-border' : 'w-2/5 max-w-40 border-r-2 border-border',
                      ]
                    : ['font-semibold text-muted-foreground', !vertical && "after:content-[':']"],
                )}
              >
                {item.label}
              </dt>
              <dd className={cn('m-0 min-w-0 text-sm break-words text-foreground', bordered && [pad, 'flex-1'])}>{item.children}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
