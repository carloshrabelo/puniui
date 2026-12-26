import { cva, type VariantProps } from 'class-variance-authority'
import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export const typographyVariants = cva('m-0', {
  variants: {
    variant: {
      h1: 'font-display text-4xl leading-tight font-bold tracking-tight',
      h2: 'font-display text-3xl leading-tight font-bold',
      h3: 'font-display text-2xl leading-snug font-bold',
      h4: 'font-display text-xl leading-snug font-bold',
      h5: 'font-display text-lg leading-snug font-bold',
      h6: 'font-display text-base leading-snug font-bold',
      subtitle1: 'text-base leading-normal font-bold',
      subtitle2: 'text-sm leading-normal font-bold',
      body1: 'text-base leading-relaxed font-semibold',
      body2: 'text-sm leading-relaxed font-semibold',
      caption: 'text-xs leading-normal font-semibold',
      overline: 'text-xs leading-normal font-extrabold tracking-widest uppercase',
    },
    color: {
      inherit: '',
      default: 'text-foreground',
      muted: 'text-muted-foreground',
      primary: 'text-primary-ink',
      success: 'text-success-ink',
      error: 'text-destructive-ink',
      warning: 'text-warning-ink',
      info: 'text-info-ink',
    },
    align: { inherit: '', left: 'text-left', center: 'text-center', right: 'text-right', justify: 'text-justify' },
    noWrap: { true: 'truncate' },
    gutterBottom: { true: 'mb-[0.35em]' },
  },
  defaultVariants: { variant: 'body1', color: 'inherit', align: 'inherit' },
})

const elements = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  subtitle1: 'h6',
  subtitle2: 'h6',
  body1: 'p',
  body2: 'p',
  caption: 'span',
  overline: 'span',
} as const

export type TypographyProps = Omit<HTMLAttributes<HTMLElement>, 'color'> &
  VariantProps<typeof typographyVariants> & {
    /** The element to render, when the look and the meaning differ (e.g. an `h2` that looks like `h4`). */
    as?: ElementType
  }

/** Text in one of the theme's styles: Fredoka headings (h1–h6), Nunito for the rest. */
export function Typography({ variant, color, align, noWrap, gutterBottom, as, className, ...props }: TypographyProps) {
  const Tag = as ?? elements[variant ?? 'body1']
  return <Tag className={cn(typographyVariants({ variant, color, align, noWrap, gutterBottom }), className)} {...props} />
}
