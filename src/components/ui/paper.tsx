import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const paperVariants = cva('bg-card text-card-foreground', {
  variants: {
    variant: {
      /** The Card frame: 2px border, thicker at the bottom. */
      outlined: 'border-2 border-b-4 border-border',
      /** No border; depth comes from `elevation`. For things that float over the content. */
      elevation: '',
    },
    elevation: { 0: '', 1: 'shadow-sm', 2: 'shadow-md', 3: 'shadow-lg' },
    square: { true: 'rounded-none', false: 'rounded-2xl' },
  },
  compoundVariants: [{ variant: 'outlined', elevation: [1, 2, 3], className: 'shadow-none' }],
  defaultVariants: { variant: 'outlined', elevation: 1, square: false },
})

export type PaperProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof paperVariants> & {
    as?: 'div' | 'section' | 'article' | 'aside'
  }

/** A plain surface with no padding: the base of Card, menus and panels. Outlined by default, like Card. */
export function Paper({ as: Tag = 'div', variant, elevation, square, className, ...props }: PaperProps) {
  return <Tag className={cn(paperVariants({ variant, elevation, square }), className)} {...props} />
}
