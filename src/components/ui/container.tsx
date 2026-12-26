import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const containerVariants = cva('mx-auto w-full', {
  variants: {
    /** Widest the content gets: 448, 640, 768, 1024 or 1280px, or no limit (`false`). */
    maxWidth: {
      xs: 'max-w-[28rem]',
      sm: 'max-w-[40rem]',
      md: 'max-w-[48rem]',
      lg: 'max-w-[64rem]',
      xl: 'max-w-[80rem]',
      false: '',
    },
    /** Removes the side padding (16px, 24px from `md`, 32px from `xl`, as in the app's pages). */
    disableGutters: { true: '', false: 'px-4 md:px-6 xl:px-8' },
  },
  defaultVariants: { maxWidth: 'lg', disableGutters: false },
})

export type ContainerProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof containerVariants> & {
    as?: 'div' | 'main' | 'section' | 'header' | 'footer'
  }

/** Centres the content horizontally and keeps it at a readable width. */
export function Container({ as: Tag = 'div', maxWidth, disableGutters, className, ...props }: ContainerProps) {
  return <Tag className={cn(containerVariants({ maxWidth, disableGutters }), className)} {...props} />
}
