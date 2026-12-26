import { Children, type HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { type Responsive, responsiveClasses } from './stack'

type Columns = 1 | 2 | 3 | 4 | 5 | 6
type Spacing = 0 | 1 | 2 | 3 | 4 | 6

// Written out in full so Tailwind finds the classes.
const columnClasses = {
  base: { 1: 'columns-1', 2: 'columns-2', 3: 'columns-3', 4: 'columns-4', 5: 'columns-5', 6: 'columns-6' },
  sm: { 1: 'sm:columns-1', 2: 'sm:columns-2', 3: 'sm:columns-3', 4: 'sm:columns-4', 5: 'sm:columns-5', 6: 'sm:columns-6' },
  md: { 1: 'md:columns-1', 2: 'md:columns-2', 3: 'md:columns-3', 4: 'md:columns-4', 5: 'md:columns-5', 6: 'md:columns-6' },
  lg: { 1: 'lg:columns-1', 2: 'lg:columns-2', 3: 'lg:columns-3', 4: 'lg:columns-4', 5: 'lg:columns-5', 6: 'lg:columns-6' },
  xl: { 1: 'xl:columns-1', 2: 'xl:columns-2', 3: 'xl:columns-3', 4: 'xl:columns-4', 5: 'xl:columns-5', 6: 'xl:columns-6' },
}
const gapClasses = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 6: 'gap-6' }
const itemGapClasses = { 0: 'mb-0', 1: 'mb-1', 2: 'mb-2', 3: 'mb-3', 4: 'mb-4', 6: 'mb-6' }

export type MasonryProps = HTMLAttributes<HTMLDivElement> & {
  /** Number of columns, optionally per breakpoint: `{ base: 1, sm: 2, lg: 3 }`. */
  columns?: Responsive<Columns>
  /** Space between items, in Tailwind's scale (4 = 16px). */
  spacing?: Spacing
}

/**
 * Items of different heights packed in columns, with no gaps under the short ones. Uses CSS columns: items flow down
 * the first column, then the second, so reading order goes column by column.
 */
export function Masonry({ columns = 3, spacing = 4, className, children, ...props }: MasonryProps) {
  return (
    <div className={cn(responsiveClasses(columns, columnClasses), gapClasses[spacing], className)} {...props}>
      {Children.map(children, (child) => (
        <div className={cn('break-inside-avoid', itemGapClasses[spacing])}>{child}</div>
      ))}
    </div>
  )
}
