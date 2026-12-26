import { Children, Fragment, type HTMLAttributes, isValidElement, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type StackDirection = 'column' | 'row' | 'column-reverse' | 'row-reverse'
export type Responsive<T> = T | { base?: T; sm?: T; md?: T; lg?: T; xl?: T }
export type StackSpacing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12

// Written out in full so Tailwind finds the classes.
const directions = {
  base: { column: 'flex-col', row: 'flex-row', 'column-reverse': 'flex-col-reverse', 'row-reverse': 'flex-row-reverse' },
  sm: { column: 'sm:flex-col', row: 'sm:flex-row', 'column-reverse': 'sm:flex-col-reverse', 'row-reverse': 'sm:flex-row-reverse' },
  md: { column: 'md:flex-col', row: 'md:flex-row', 'column-reverse': 'md:flex-col-reverse', 'row-reverse': 'md:flex-row-reverse' },
  lg: { column: 'lg:flex-col', row: 'lg:flex-row', 'column-reverse': 'lg:flex-col-reverse', 'row-reverse': 'lg:flex-row-reverse' },
  xl: { column: 'xl:flex-col', row: 'xl:flex-row', 'column-reverse': 'xl:flex-col-reverse', 'row-reverse': 'xl:flex-row-reverse' },
} as const

const gaps = {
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
} as const

const aligns = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline' }
const justifies = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
}

type Breakpoint = keyof typeof directions

/** Classes of a responsive value, from a table of full class names per breakpoint. */
export function responsiveClasses<T extends string | number>(value: Responsive<T>, table: Record<Breakpoint, Record<T, string>>) {
  if (typeof value !== 'object') return table.base[value]
  return (Object.keys(table) as Breakpoint[])
    .filter((breakpoint) => value[breakpoint] !== undefined)
    .map((breakpoint) => table[breakpoint][value[breakpoint] as T])
    .join(' ')
}

export type StackProps = HTMLAttributes<HTMLElement> & {
  /** Column (default) or row, optionally per breakpoint: `{ base: 'column', md: 'row' }`. */
  direction?: Responsive<StackDirection>
  /** Space between the children, in Tailwind's scale (4 = 16px), optionally per breakpoint. */
  spacing?: Responsive<StackSpacing>
  /** An element put between every two children, e.g. a vertical line. */
  divider?: ReactNode
  alignItems?: keyof typeof aligns
  justifyContent?: keyof typeof justifies
  /** Lets the children wrap onto more lines. */
  wrap?: boolean
  as?: 'div' | 'section' | 'ul' | 'ol' | 'nav' | 'header' | 'footer'
}

/** Lays out its children in one direction, with even space and optional dividers between them. */
export function Stack({
  direction = 'column',
  spacing = 0,
  divider,
  alignItems,
  justifyContent,
  wrap = false,
  as: Tag = 'div',
  className,
  children,
  ...props
}: StackProps) {
  const items = Children.toArray(children).filter(isValidElement)
  return (
    <Tag
      className={cn(
        'flex',
        responsiveClasses(direction, directions),
        responsiveClasses(spacing, gaps),
        alignItems && aligns[alignItems],
        justifyContent && justifies[justifyContent],
        wrap && 'flex-wrap',
        className,
      )}
      {...props}
    >
      {divider === undefined
        ? children
        : items.map((child, index) => (
            <Fragment key={child.key ?? index}>
              {index > 0 && divider}
              {child}
            </Fragment>
          ))}
    </Tag>
  )
}
