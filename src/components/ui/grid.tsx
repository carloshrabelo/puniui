import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { type Responsive, responsiveClasses, type StackSpacing } from './stack'

// Every class written out in full, per breakpoint, so Tailwind finds them.
const columnClasses = {
  base: {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    7: 'grid-cols-7',
    8: 'grid-cols-8',
    9: 'grid-cols-9',
    10: 'grid-cols-10',
    11: 'grid-cols-11',
    12: 'grid-cols-12',
  },
  sm: {
    1: 'sm:grid-cols-1',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
    5: 'sm:grid-cols-5',
    6: 'sm:grid-cols-6',
    7: 'sm:grid-cols-7',
    8: 'sm:grid-cols-8',
    9: 'sm:grid-cols-9',
    10: 'sm:grid-cols-10',
    11: 'sm:grid-cols-11',
    12: 'sm:grid-cols-12',
  },
  md: {
    1: 'md:grid-cols-1',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
    5: 'md:grid-cols-5',
    6: 'md:grid-cols-6',
    7: 'md:grid-cols-7',
    8: 'md:grid-cols-8',
    9: 'md:grid-cols-9',
    10: 'md:grid-cols-10',
    11: 'md:grid-cols-11',
    12: 'md:grid-cols-12',
  },
  lg: {
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-5',
    6: 'lg:grid-cols-6',
    7: 'lg:grid-cols-7',
    8: 'lg:grid-cols-8',
    9: 'lg:grid-cols-9',
    10: 'lg:grid-cols-10',
    11: 'lg:grid-cols-11',
    12: 'lg:grid-cols-12',
  },
  xl: {
    1: 'xl:grid-cols-1',
    2: 'xl:grid-cols-2',
    3: 'xl:grid-cols-3',
    4: 'xl:grid-cols-4',
    5: 'xl:grid-cols-5',
    6: 'xl:grid-cols-6',
    7: 'xl:grid-cols-7',
    8: 'xl:grid-cols-8',
    9: 'xl:grid-cols-9',
    10: 'xl:grid-cols-10',
    11: 'xl:grid-cols-11',
    12: 'xl:grid-cols-12',
  },
}

const spanClasses = {
  base: {
    1: 'col-span-1',
    2: 'col-span-2',
    3: 'col-span-3',
    4: 'col-span-4',
    5: 'col-span-5',
    6: 'col-span-6',
    7: 'col-span-7',
    8: 'col-span-8',
    9: 'col-span-9',
    10: 'col-span-10',
    11: 'col-span-11',
    12: 'col-span-12',
    full: 'col-span-full',
  },
  sm: {
    1: 'sm:col-span-1',
    2: 'sm:col-span-2',
    3: 'sm:col-span-3',
    4: 'sm:col-span-4',
    5: 'sm:col-span-5',
    6: 'sm:col-span-6',
    7: 'sm:col-span-7',
    8: 'sm:col-span-8',
    9: 'sm:col-span-9',
    10: 'sm:col-span-10',
    11: 'sm:col-span-11',
    12: 'sm:col-span-12',
    full: 'sm:col-span-full',
  },
  md: {
    1: 'md:col-span-1',
    2: 'md:col-span-2',
    3: 'md:col-span-3',
    4: 'md:col-span-4',
    5: 'md:col-span-5',
    6: 'md:col-span-6',
    7: 'md:col-span-7',
    8: 'md:col-span-8',
    9: 'md:col-span-9',
    10: 'md:col-span-10',
    11: 'md:col-span-11',
    12: 'md:col-span-12',
    full: 'md:col-span-full',
  },
  lg: {
    1: 'lg:col-span-1',
    2: 'lg:col-span-2',
    3: 'lg:col-span-3',
    4: 'lg:col-span-4',
    5: 'lg:col-span-5',
    6: 'lg:col-span-6',
    7: 'lg:col-span-7',
    8: 'lg:col-span-8',
    9: 'lg:col-span-9',
    10: 'lg:col-span-10',
    11: 'lg:col-span-11',
    12: 'lg:col-span-12',
    full: 'lg:col-span-full',
  },
  xl: {
    1: 'xl:col-span-1',
    2: 'xl:col-span-2',
    3: 'xl:col-span-3',
    4: 'xl:col-span-4',
    5: 'xl:col-span-5',
    6: 'xl:col-span-6',
    7: 'xl:col-span-7',
    8: 'xl:col-span-8',
    9: 'xl:col-span-9',
    10: 'xl:col-span-10',
    11: 'xl:col-span-11',
    12: 'xl:col-span-12',
    full: 'xl:col-span-full',
  },
}

const gapClasses = {
  base: { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 5: 'gap-5', 6: 'gap-6', 8: 'gap-8', 10: 'gap-10', 12: 'gap-12' },
  sm: {
    0: 'sm:gap-0',
    1: 'sm:gap-1',
    2: 'sm:gap-2',
    3: 'sm:gap-3',
    4: 'sm:gap-4',
    5: 'sm:gap-5',
    6: 'sm:gap-6',
    8: 'sm:gap-8',
    10: 'sm:gap-10',
    12: 'sm:gap-12',
  },
  md: {
    0: 'md:gap-0',
    1: 'md:gap-1',
    2: 'md:gap-2',
    3: 'md:gap-3',
    4: 'md:gap-4',
    5: 'md:gap-5',
    6: 'md:gap-6',
    8: 'md:gap-8',
    10: 'md:gap-10',
    12: 'md:gap-12',
  },
  lg: {
    0: 'lg:gap-0',
    1: 'lg:gap-1',
    2: 'lg:gap-2',
    3: 'lg:gap-3',
    4: 'lg:gap-4',
    5: 'lg:gap-5',
    6: 'lg:gap-6',
    8: 'lg:gap-8',
    10: 'lg:gap-10',
    12: 'lg:gap-12',
  },
  xl: {
    0: 'xl:gap-0',
    1: 'xl:gap-1',
    2: 'xl:gap-2',
    3: 'xl:gap-3',
    4: 'xl:gap-4',
    5: 'xl:gap-5',
    6: 'xl:gap-6',
    8: 'xl:gap-8',
    10: 'xl:gap-10',
    12: 'xl:gap-12',
  },
}

/** `offset` n starts the item at column n + 1. */
const offsetClasses = {
  base: {
    0: 'col-start-1',
    1: 'col-start-2',
    2: 'col-start-3',
    3: 'col-start-4',
    4: 'col-start-5',
    5: 'col-start-6',
    6: 'col-start-7',
    7: 'col-start-8',
    8: 'col-start-9',
    9: 'col-start-10',
    10: 'col-start-11',
    11: 'col-start-12',
  },
  sm: {
    0: 'sm:col-start-1',
    1: 'sm:col-start-2',
    2: 'sm:col-start-3',
    3: 'sm:col-start-4',
    4: 'sm:col-start-5',
    5: 'sm:col-start-6',
    6: 'sm:col-start-7',
    7: 'sm:col-start-8',
    8: 'sm:col-start-9',
    9: 'sm:col-start-10',
    10: 'sm:col-start-11',
    11: 'sm:col-start-12',
  },
  md: {
    0: 'md:col-start-1',
    1: 'md:col-start-2',
    2: 'md:col-start-3',
    3: 'md:col-start-4',
    4: 'md:col-start-5',
    5: 'md:col-start-6',
    6: 'md:col-start-7',
    7: 'md:col-start-8',
    8: 'md:col-start-9',
    9: 'md:col-start-10',
    10: 'md:col-start-11',
    11: 'md:col-start-12',
  },
  lg: {
    0: 'lg:col-start-1',
    1: 'lg:col-start-2',
    2: 'lg:col-start-3',
    3: 'lg:col-start-4',
    4: 'lg:col-start-5',
    5: 'lg:col-start-6',
    6: 'lg:col-start-7',
    7: 'lg:col-start-8',
    8: 'lg:col-start-9',
    9: 'lg:col-start-10',
    10: 'lg:col-start-11',
    11: 'lg:col-start-12',
  },
  xl: {
    0: 'xl:col-start-1',
    1: 'xl:col-start-2',
    2: 'xl:col-start-3',
    3: 'xl:col-start-4',
    4: 'xl:col-start-5',
    5: 'xl:col-start-6',
    6: 'xl:col-start-7',
    7: 'xl:col-start-8',
    8: 'xl:col-start-9',
    9: 'xl:col-start-10',
    10: 'xl:col-start-11',
    11: 'xl:col-start-12',
  },
}

export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
export type GridSize = GridColumns | 'full'
export type GridOffset = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

export type GridProps = HTMLAttributes<HTMLDivElement> & {
  /** Number of columns (12 by default), optionally per breakpoint: `{ base: 4, md: 12 }`. */
  columns?: Responsive<GridColumns>
  /** Space between items, in Tailwind's scale (4 = 16px), optionally per breakpoint. */
  spacing?: Responsive<StackSpacing>
}

/** A CSS grid of columns. Put GridItems in it and say how many columns each takes. */
export function Grid({ columns = 12, spacing = 4, className, ...props }: GridProps) {
  return (
    <div className={cn('grid', responsiveClasses(columns, columnClasses), responsiveClasses(spacing, gapClasses), className)} {...props} />
  )
}

export type GridItemProps = HTMLAttributes<HTMLDivElement> & {
  /** Columns taken, optionally per breakpoint: `{ base: 12, sm: 6, lg: 4 }`. One column by default. */
  size?: Responsive<GridSize>
  /** Columns left empty before the item, optionally per breakpoint. */
  offset?: Responsive<GridOffset>
}

/** One cell of a Grid. */
export function GridItem({ size, offset, className, ...props }: GridItemProps) {
  return (
    <div
      className={cn(
        'min-w-0',
        size !== undefined && responsiveClasses(size, spanClasses),
        offset !== undefined && responsiveClasses(offset, offsetClasses),
        className,
      )}
      {...props}
    />
  )
}
