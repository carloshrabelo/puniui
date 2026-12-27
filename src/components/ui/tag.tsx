import { Children, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { QuestionIcon } from './icons'

// Read-only tags for values: a price, a duration, a count, each with what it is for ("€5 members"). Unlike Chip they
// have a flat 2px frame and no 3D base, because nothing about them can be pressed.

export type TagProps = {
  /** The value, shown in bold with tabular figures: "€5", "90 min". */
  value?: ReactNode
  /** What the value is for, in a muted colour: "members". Without `value`, the tag shows only the label. */
  label?: ReactNode
  /**
   * Shown instead of the label: an icon for what the value is for. The label is then the tag's tooltip and is read by
   * screen readers, so give one.
   */
  icon?: ReactNode
  /** The value is not confirmed: a question mark after it, and this reason as tooltip and screen-reader text. */
  uncertain?: string
  /** `stacked`: the label under the value, in a smaller tag. */
  layout?: 'inline' | 'stacked'
  /** `primary`: filled with the primary colour, to single out one value (the main price). */
  color?: 'neutral' | 'primary'
  size?: 'small' | 'medium'
  /** Dashed frame: not a value, e.g. "See description" when there is no price. */
  dashed?: boolean
  className?: string
}

const sizes = { small: 'h-6 px-1.5 text-xs', medium: 'h-7 px-2 text-[13px]' }

function Parts({ value, label, icon, uncertain, color, stacked }: TagProps & { stacked?: boolean }) {
  const muted = color === 'primary' ? 'opacity-80' : 'text-muted-foreground'
  return (
    <>
      {value !== undefined && (
        <span className="inline-flex items-center gap-0.5 font-bold" title={uncertain}>
          {value}
          {uncertain && (
            <>
              <QuestionIcon className={cn('size-3.5', muted)} />
              <span className="sr-only"> ({uncertain})</span>
            </>
          )}
        </span>
      )}
      {/* A space for screen readers ("€5 members"); a flex row ignores it, the gap does the spacing. */}
      {value !== undefined && (label || icon) && ' '}
      {icon ? (
        <>
          <span aria-hidden="true" className={cn('inline-flex [&_svg]:size-3.5', muted)}>
            {icon}
          </span>
          {label && <span className="sr-only">{label}</span>}
        </>
      ) : (
        label && (
          <span className={cn(value !== undefined && 'font-semibold', stacked ? 'text-[10px] leading-tight' : '', muted)}>{label}</span>
        )
      )}
    </>
  )
}

/** A read-only value with its label, e.g. a price: "€5 members". */
export function Tag({ value, label, icon, uncertain, layout = 'inline', color = 'neutral', size = 'medium', dashed, className }: TagProps) {
  const stacked = layout === 'stacked'
  return (
    <span
      title={icon && typeof label === 'string' ? label : undefined}
      className={cn(
        'inline-flex shrink-0 rounded-xl border-2 whitespace-nowrap tabular-nums',
        stacked ? 'flex-col items-center rounded-lg px-2 py-0.5 text-xs leading-tight' : cn('items-center gap-1', sizes[size]),
        color === 'primary' ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-foreground',
        dashed && 'border-dashed',
        className,
      )}
    >
      <Parts value={value} label={label} icon={icon} uncertain={uncertain} color={color} stacked={stacked} />
    </span>
  )
}

export type TagGroupProps = {
  /** Tags (or any other elements). */
  children: ReactNode
  /**
   * One pill split by dividers instead of separate tags: a value with its details ("€8 | drink included"). The tags
   * inside lose their own frame.
   */
  joined?: boolean
  /** Dashed frame and dividers, for a joined group that is not a value ("See description | Ask the organizer"). */
  dashed?: boolean
  size?: 'small' | 'medium'
  /** Text after the tags, in a muted colour: notes that are not values ("cash only"). */
  extras?: ReactNode
  /** Accessible name, when the tags need one as a whole (e.g. "Prices"). It then becomes a list of its tags. */
  label?: string
  className?: string
}

/** Lays tags out in a wrapping row, or joins them into one pill. */
export function TagGroup({ children, joined, dashed, size = 'medium', extras, label, className }: TagGroupProps) {
  const items = Children.toArray(children)
  const list = label ? { role: 'list', 'aria-label': label } : {}
  const item = label ? { role: 'listitem' } : {}
  const tags = joined ? (
    <span
      {...list}
      className={cn(
        'inline-flex items-stretch divide-x-2 divide-border overflow-hidden rounded-xl border-2 border-border tabular-nums',
        size === 'small' ? 'h-6' : 'h-7',
        dashed && 'divide-dashed border-dashed',
        // The tags inside become plain segments: no frame, no rounding, no height of their own.
        '[&>*>span:not(.sr-only)]:h-full [&>*>span:not(.sr-only)]:rounded-none [&>*>span:not(.sr-only)]:border-0',
      )}
    >
      {items.map((child, index) => (
        <span key={index} {...item} className="flex">
          {/* The dividers are only drawn: screen readers get a comma between the parts. */}
          {index > 0 && <span className="sr-only">, </span>}
          {child}
        </span>
      ))}
    </span>
  ) : label ? (
    <span {...list} className="contents">
      {items.map((child, index) => (
        <span key={index} {...item} className="inline-flex">
          {child}
        </span>
      ))}
    </span>
  ) : (
    items
  )
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1', className)}>
      {tags}
      {extras && <span className={cn('text-muted-foreground', size === 'small' ? 'text-xs' : 'text-[13px]')}>{extras}</span>}
    </span>
  )
}

/**
 * Formats a price with the browser's number formatting: `formatPrice(5, { currency: 'EUR', locale: 'en' })` gives
 * "€5", and 0 gives `freeText`. Whole amounts have no decimals.
 */
export function formatPrice(
  amount: number,
  { currency, locale, freeText = 'Free' }: { currency: string; locale?: string; freeText?: string },
) {
  if (amount === 0) return freeText
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
