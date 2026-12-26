import { useId, useState } from 'react'
import { cn } from '../../lib/utils'
import { StarIcon } from './icons'

export type RatingProps = {
  value: number | null
  /** Clicking the current value again clears it (`null`). */
  onChange?: (value: number | null) => void
  /** Number of stars. */
  max?: number
  /** Shows the value (fractions too, e.g. 3.5) without letting it change. */
  readOnly?: boolean
  disabled?: boolean
  size?: 'small' | 'medium' | 'large'
  /** Name of the rating for screen readers. */
  label?: string
  /** Name of each star, e.g. `(n) => \`${n} stars\``. */
  getLabelText?: (value: number) => string
  name?: string
  className?: string
}

const sizes = { small: 'size-5', medium: 'size-7', large: 'size-9' }

const defaultLabelText = (n: number) => `${n} star${n === 1 ? '' : 's'}`

function Star({ fill, size }: { fill: number; size: string }) {
  return (
    <span className={cn('relative inline-flex', size)}>
      <StarIcon className="size-full text-muted-foreground/25" />
      {fill > 0 && (
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
          <StarIcon className={cn('text-warning', size)} />
        </span>
      )}
    </span>
  )
}

/** Stars to rate something, like a native radio group (arrow keys change the value). Read-only, it shows a score. */
export function Rating({
  value,
  onChange,
  max = 5,
  readOnly = false,
  disabled = false,
  size = 'medium',
  label = 'Rating',
  getLabelText = defaultLabelText,
  name,
  className,
}: RatingProps) {
  const autoName = useId()
  const [hover, setHover] = useState<number | null>(null)
  const stars = Array.from({ length: max }, (_, i) => i + 1)

  if (readOnly)
    return (
      <span role="img" aria-label={`${label}: ${value ?? 0} out of ${max}`} className={cn('inline-flex', className)}>
        {stars.map((n) => (
          <Star key={n} size={sizes[size]} fill={Math.min(1, Math.max(0, (value ?? 0) - n + 1))} />
        ))}
      </span>
    )

  const shown = hover ?? value ?? 0
  return (
    <fieldset
      disabled={disabled}
      onMouseLeave={() => setHover(null)}
      className={cn('m-0 inline-flex border-0 p-0', disabled && 'opacity-60', className)}
    >
      <legend className="sr-only">{label}</legend>
      {stars.map((n) => (
        <label
          key={n}
          onMouseEnter={() => !disabled && setHover(n)}
          className={cn(
            'inline-flex cursor-pointer rounded-md transition-transform has-focus-visible:outline-2 has-focus-visible:outline-ring',
            !disabled && 'hover:scale-110',
            disabled && 'cursor-not-allowed',
          )}
        >
          <input
            type="radio"
            name={name ?? autoName}
            value={n}
            checked={value === n}
            // Clicking (or arrow keys, which also click) picks; clicking the checked star clears.
            onChange={() => {}}
            onClick={() => onChange?.(value === n ? null : n)}
            className="sr-only"
          />
          <span className="sr-only">{getLabelText(n)}</span>
          <Star size={sizes[size]} fill={n <= shown ? 1 : 0} />
        </label>
      ))}
    </fieldset>
  )
}
