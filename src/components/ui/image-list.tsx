import { createContext, type CSSProperties, type HTMLAttributes, type ReactNode, useContext } from 'react'
import { cn } from '../../lib/utils'
import { ImagePreviewGroup } from './image'

const colClasses = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' }
const masonryColClasses = { 1: 'columns-1', 2: 'columns-2', 3: 'columns-3', 4: 'columns-4', 5: 'columns-5', 6: 'columns-6' }
const gapClasses = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4' }
const masonryItemGap = { 0: 'mb-0', 1: 'mb-1', 2: 'mb-2', 3: 'mb-3', 4: 'mb-4' }
const spanCol = { 1: '', 2: 'col-span-2', 3: 'col-span-3', 4: 'col-span-4', 5: 'col-span-5', 6: 'col-span-6' }
const spanRow = { 1: '', 2: 'row-span-2', 3: 'row-span-3', 4: 'row-span-4' }

type Cols = keyof typeof colClasses
type Gap = keyof typeof gapClasses

const ImageListContext = createContext<{ variant: 'standard' | 'quilted' | 'masonry'; gap: Gap }>({ variant: 'standard', gap: 1 })

export type ImageListProps = HTMLAttributes<HTMLUListElement> & {
  /** `standard`: equal cells. `quilted`: items span several cells. `masonry`: images keep their height, in columns. */
  variant?: 'standard' | 'quilted' | 'masonry'
  cols?: Cols
  /** Space between images, in Tailwind's scale (1 = 4px). */
  gap?: Gap
  /** Height of a row in px (standard and quilted). */
  rowHeight?: number
  /** Shares one preview between the Images inside, with previous and next (an ImagePreviewGroup). */
  preview?: boolean
}

/** A grid of images, e.g. photos of past events. */
export function ImageList({
  variant = 'standard',
  cols = 3,
  gap = 1,
  rowHeight = 164,
  preview = false,
  className,
  style,
  ...props
}: ImageListProps) {
  const masonry = variant === 'masonry'
  const list = (
    <ImageListContext value={{ variant, gap }}>
      <ul
        className={cn('m-0 list-none p-0', masonry ? masonryColClasses[cols] : ['grid', colClasses[cols]], gapClasses[gap], className)}
        style={masonry ? style : ({ gridAutoRows: `${rowHeight}px`, ...style } as CSSProperties)}
        {...props}
      />
    </ImageListContext>
  )
  return preview ? <ImagePreviewGroup>{list}</ImagePreviewGroup> : list
}

export type ImageListItemProps = HTMLAttributes<HTMLLIElement> & {
  /** Columns taken (quilted). */
  cols?: keyof typeof spanCol
  /** Rows taken (quilted). */
  rows?: keyof typeof spanRow
  children: ReactNode
}

/** One image of the list (an `<img>`, an Image, or any element), optionally with an ImageListItemBar. */
export function ImageListItem({ cols = 1, rows = 1, className, children, ...props }: ImageListItemProps) {
  const { variant, gap } = useContext(ImageListContext)
  return (
    <li
      className={cn(
        'relative overflow-hidden rounded-xl [&>img]:block [&>img]:w-full [&>img]:object-cover [&>[data-image]]:block [&>[data-image]]:w-full [&>[data-image]]:rounded-none',
        variant === 'masonry'
          ? ['break-inside-avoid', masonryItemGap[gap]]
          : ['h-full [&>img]:h-full [&>[data-image]]:h-full', spanCol[cols], spanRow[rows]],
        className,
      )}
      {...props}
    >
      {children}
    </li>
  )
}

export type ImageListItemBarProps = {
  title: ReactNode
  subtitle?: ReactNode
  /** A button at the end, e.g. "save". */
  actionIcon?: ReactNode
  /** Over the image at the bottom (default) or top, or under it. */
  position?: 'bottom' | 'top' | 'below'
}

/** Title (and subtitle) of an image, over it on a dark gradient or under it. */
export function ImageListItemBar({ title, subtitle, actionIcon, position = 'bottom' }: ImageListItemBarProps) {
  const below = position === 'below'
  return (
    <div
      className={cn(
        'flex items-center gap-2',
        below
          ? 'bg-card px-1 py-2 text-card-foreground'
          : [
              'absolute inset-x-0 px-3 py-2 text-white',
              position === 'top'
                ? 'top-0 bg-linear-to-b from-black/70 to-transparent'
                : 'bottom-0 bg-linear-to-t from-black/70 to-transparent',
            ],
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-sm font-bold">{title}</p>
        {subtitle !== undefined && (
          <p className={cn('m-0 truncate text-xs', below ? 'text-muted-foreground' : 'text-white/80')}>{subtitle}</p>
        )}
      </div>
      {actionIcon}
    </div>
  )
}
