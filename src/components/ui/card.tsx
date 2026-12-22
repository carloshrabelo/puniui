import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const cardVariants = cva('bg-card p-4 text-card-foreground rounded-2xl border-2 border-b-4 border-border', {
  variants: {
    variant: {
      card: '',
      // Floating panel (popover, map popup): the theme's only shadow, a soft one, because it sits over the content.
      panel: 'shadow-md',
    },
  },
  defaultVariants: { variant: 'card' },
})

export type CardProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof cardVariants> & {
    as?: 'article' | 'section' | 'div' | 'form'
  }

/** Default surface: 2px border, thicker at the bottom, very rounded corners, no shadow. */
export function Card({ as: Tag = 'div', variant, className, ...props }: CardProps) {
  return <Tag className={cn(cardVariants({ variant }), className)} {...props} />
}
