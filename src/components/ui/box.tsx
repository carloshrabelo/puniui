import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type BoxProps = HTMLAttributes<HTMLElement> & {
  /** The element to render. */
  as?: 'div' | 'span' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'main' | 'nav' | 'ul' | 'ol' | 'li'
}

/** A neutral element styled with classes: what MUI's `sx` does, done with Tailwind in `className`. */
export function Box({ as: Tag = 'div', className, ...props }: BoxProps) {
  return <Tag className={cn(className)} {...props} />
}
