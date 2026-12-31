import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'

export const kbdVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-lg border-2 border-b-4 border-border bg-card align-middle font-sans font-bold whitespace-nowrap text-card-foreground',
  {
    variants: {
      size: {
        small: 'h-6 min-w-6 px-1 text-[0.6875rem]',
        medium: 'h-7 min-w-7 px-1.5 text-xs',
        large: 'h-9 min-w-9 px-2 text-sm',
      },
    },
    defaultVariants: { size: 'medium' },
  },
)

export type KbdProps = ComponentProps<'kbd'> & VariantProps<typeof kbdVariants>

/** A key of the keyboard, drawn like the theme's 3D buttons. For a shortcut, one per key. */
export function Kbd({ size, className, ...props }: KbdProps) {
  return <kbd className={cn(kbdVariants({ size }), className)} {...props} />
}
