import { cva, type VariantProps } from 'class-variance-authority'
import { Children, type ReactNode, useState } from 'react'
import { cn } from '../../lib/utils'

export const avatarVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center overflow-hidden border-2 border-card bg-muted font-display font-bold text-muted-foreground select-none',
  {
    variants: {
      size: { small: 'size-8 text-xs', medium: 'size-10 text-sm', large: 'size-14 text-lg' },
      variant: { circular: 'rounded-full', rounded: 'rounded-xl', square: 'rounded-none' },
    },
    defaultVariants: { size: 'medium', variant: 'circular' },
  },
)

/** Background colours for initials, picked from the name so the same person always gets the same one. */
const tones = [
  'bg-primary/15 text-primary-ink',
  'bg-success/15 text-success-ink',
  'bg-info/10 text-info-ink',
  'bg-warning/25 text-warning-ink',
  'bg-destructive/15 text-destructive-ink',
]

/** Up to two initials: "Ana Lima" → "AL", "Kizomba" → "K". */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join('')
    .toUpperCase()

const toneOf = (name: string) => {
  let sum = 0
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i)
  return tones[sum % tones.length]
}

export type AvatarProps = VariantProps<typeof avatarVariants> & {
  /** Name of the person or thing: the image's alt text, and the initials when there is no image. */
  name: string
  src?: string
  /** Replaces the initials, e.g. an icon. */
  children?: ReactNode
  className?: string
}

/** A picture of a person or a place, with their initials (in a colour of their own) when there is no picture or it fails. */
export function Avatar({ name, src, size, variant, children, className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const image = src && !failed
  return (
    <span
      role={image ? undefined : 'img'}
      aria-label={image ? undefined : name}
      className={cn(avatarVariants({ size, variant }), !image && !children && toneOf(name), className)}
    >
      {image ? (
        <img src={src} alt={name} onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        (children ?? <span aria-hidden="true">{initials(name)}</span>)
      )}
    </span>
  )
}

export type AvatarGroupProps = {
  children: ReactNode
  /** Avatars shown before the rest turn into "+N". */
  max?: number
  /** Total when there are more than the children given, e.g. 120 people going. */
  total?: number
  size?: AvatarProps['size']
  /** Accessible name of the group, e.g. "People going". */
  label?: string
  className?: string
}

/** Overlapping avatars, with "+N" for the rest. */
export function AvatarGroup({ children, max = 4, total, size, label, className }: AvatarGroupProps) {
  const items = Children.toArray(children)
  const shown = items.length > max ? items.slice(0, max - 1) : items
  const rest = (total ?? items.length) - shown.length
  return (
    <div role="group" aria-label={label} className={cn('flex items-center -space-x-2', className)}>
      {shown}
      {rest > 0 && (
        <span role="img" aria-label={`and ${rest} more`} className={avatarVariants({ size })}>
          <span aria-hidden="true">+{rest}</span>
        </span>
      )}
    </div>
  )
}
