import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Skeleton, type SkeletonAnimation, SkeletonAnimationProvider } from './skeleton'

// Ready-made placeholders for common layouts. Each takes `animation` (for all its blocks) and `className`; they are
// mobile first: one column on small screens, more from the `sm` breakpoint up.

type RecipeProps = { animation?: SkeletonAnimation; className?: string }

function Recipe({ animation, children }: { animation?: SkeletonAnimation; children: ReactNode }) {
  return animation ? <SkeletonAnimationProvider animation={animation}>{children}</SkeletonAnimationProvider> : <>{children}</>
}

// The card frame of PuniUI (Card's default look), without its content.
const cardFrame = 'rounded-2xl border-2 border-b-4 border-border bg-card p-4'

/** A card: media, a title, two lines of text and two actions. */
export function SkeletonCard({ animation, className, media = true }: RecipeProps & { media?: boolean }) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn(cardFrame, 'flex w-full max-w-sm flex-col gap-3', className)}>
        {media && <Skeleton className="-mx-4 -mt-4 aspect-video w-[calc(100%+2rem)] rounded-t-[14px] rounded-b-none" />}
        <Skeleton variant="text" className="h-5 w-3/4" />
        <Skeleton variant="text" lines={2} />
        <div className="flex flex-wrap gap-2 pt-1">
          <Skeleton variant="button" size="small" />
          <Skeleton variant="button" size="small" className="w-24" />
        </div>
      </div>
    </Recipe>
  )
}

/** List rows: an avatar and two lines each. */
export function SkeletonList({ animation, className, rows = 3 }: RecipeProps & { rows?: number }) {
  return (
    <Recipe animation={animation}>
      <ul aria-hidden="true" className={cn('m-0 flex w-full list-none flex-col gap-4 p-0', className)}>
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex items-center gap-3">
            <Skeleton variant="circular" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton variant="text" className="w-2/5" />
              <Skeleton variant="text" className="h-3 w-3/4" />
            </div>
          </li>
        ))}
      </ul>
    </Recipe>
  )
}

/** Table rows. On small screens each row stacks its cells; from `sm` up they sit in columns. */
export function SkeletonTable({ animation, className, rows = 4, columns = 4 }: RecipeProps & { rows?: number; columns?: number }) {
  const widths = ['w-4/5', 'w-3/5', 'w-2/3', 'w-1/2']
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('w-full overflow-hidden rounded-2xl border-2 border-border bg-card', className)}>
        <div className="hidden gap-4 border-b-2 border-border px-4 py-3 sm:flex">
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} variant="text" className="h-3 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div
            key={row}
            className="flex flex-col gap-2 border-b-2 border-border px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:gap-4"
          >
            {Array.from({ length: columns }, (_, column) => (
              <div key={column} className="sm:flex-1">
                <Skeleton variant="text" className={widths[(row + column) % widths.length]} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Recipe>
  )
}

/** A form: labelled fields and a submit button. */
export function SkeletonForm({ animation, className, fields = 3 }: RecipeProps & { fields?: number }) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('flex w-full max-w-md flex-col gap-4', className)}>
        {Array.from({ length: fields }, (_, index) => (
          <Skeleton key={index} variant="input" />
        ))}
        <Skeleton variant="button" className="w-full sm:w-32" />
      </div>
    </Recipe>
  )
}

/** A profile header: a large avatar, a name, a subtitle and an action. Stacked and centred on small screens. */
export function SkeletonProfile({ animation, className }: RecipeProps) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('flex w-full flex-col items-center gap-4 text-center sm:flex-row sm:text-left', className)}>
        <Skeleton variant="circular" className="size-20" />
        <div className="flex w-full flex-1 flex-col items-center gap-2 sm:items-start">
          <Skeleton variant="text" className="h-5 w-40" />
          <Skeleton variant="text" className="h-3 w-56 max-w-full" />
          <div className="flex gap-2 pt-1">
            <Skeleton variant="chip" size="small" />
            <Skeleton variant="chip" size="small" className="w-20" />
          </div>
        </div>
        <Skeleton variant="button" className="w-full sm:w-28" />
      </div>
    </Recipe>
  )
}

/** A comment thread: comments with an avatar, a name, text, and one reply indented under the first. */
export function SkeletonComments({ animation, className, count = 2 }: RecipeProps & { count?: number }) {
  const comment = (key: number, reply = false) => (
    <div key={key} className={cn('flex gap-3', reply && 'ml-8 sm:ml-12')}>
      <Skeleton variant="circular" size={reply ? 'small' : 'medium'} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton variant="text" className="h-3 w-28" />
        <Skeleton variant="text" lines={2} />
      </div>
    </div>
  )
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('flex w-full flex-col gap-5', className)}>
        {Array.from({ length: count }, (_, index) => [comment(index * 2), index === 0 && comment(index * 2 + 1, true)])}
      </div>
    </Recipe>
  )
}

/** Stat cards, like Statistic: a label, a big number and a change. One column on phones, two from `sm`, four from `lg`. */
export function SkeletonStats({ animation, className, count = 4 }: RecipeProps & { count?: number }) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4', className)}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={cn(cardFrame, 'flex flex-col gap-3')}>
            <Skeleton variant="text" className="h-3 w-24" />
            <Skeleton className="h-9 w-32" />
            <Skeleton variant="chip" size="small" />
          </div>
        ))}
      </div>
    </Recipe>
  )
}

/** A grid of pictures, like Image List: two columns on phones, three from `sm`. */
export function SkeletonMediaGrid({ animation, className, count = 6 }: RecipeProps & { count?: number }) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('grid w-full grid-cols-2 gap-2 sm:grid-cols-3', className)}>
        {Array.from({ length: count }, (_, index) => (
          <Skeleton key={index} className="aspect-square w-full rounded-xl" />
        ))}
      </div>
    </Recipe>
  )
}

/** A chat: bubbles from the other person (left, with an avatar) and yours (right). */
export function SkeletonChat({ animation, className }: RecipeProps) {
  const bubbles: { mine: boolean; width: string }[] = [
    { mine: false, width: 'w-3/5' },
    { mine: false, width: 'w-2/5' },
    { mine: true, width: 'w-1/2' },
    { mine: false, width: 'w-2/3' },
    { mine: true, width: 'w-1/3' },
  ]
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn('flex w-full max-w-md flex-col gap-2', className)}>
        {bubbles.map(({ mine, width }, index) => (
          <div key={index} className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
            {!mine && <Skeleton variant="circular" size="small" />}
            <Skeleton className={cn('h-9 rounded-2xl', width, mine ? 'rounded-br-md' : 'rounded-bl-md')} />
          </div>
        ))}
      </div>
    </Recipe>
  )
}

/** A month calendar: the month and its arrows, the weekdays and six weeks of days. */
export function SkeletonCalendar({ animation, className }: RecipeProps) {
  return (
    <Recipe animation={animation}>
      <div aria-hidden="true" className={cn(cardFrame, 'flex w-full max-w-xs flex-col gap-3', className)}>
        <div className="flex items-center justify-between">
          <Skeleton variant="circular" size="small" />
          <Skeleton variant="text" className="h-4 w-28" />
          <Skeleton variant="circular" size="small" />
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={`w${index}`} variant="text" className="mx-auto h-2.5 w-5" />
          ))}
          {Array.from({ length: 42 }, (_, index) => (
            <Skeleton key={index} variant="circular" className="mx-auto size-8" />
          ))}
        </div>
      </div>
    </Recipe>
  )
}
