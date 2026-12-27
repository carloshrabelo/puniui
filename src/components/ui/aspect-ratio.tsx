import type { CSSProperties, HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type AspectRatioProps = HTMLAttributes<HTMLDivElement> & {
  /** Width divided by height, e.g. `16 / 9` or `1` for a square. */
  ratio?: number
}

/**
 * A box that keeps a width-to-height ratio as it resizes, e.g. for a video, a map or a picture. An `img`, `video` or
 * `iframe` child fills it (pictures are cropped to cover it); other children are laid out inside it as usual.
 */
export function AspectRatio({ ratio = 1, className, style, children, ...props }: AspectRatioProps) {
  return (
    <div
      {...props}
      style={{ aspectRatio: String(ratio), ...style } as CSSProperties}
      className={cn(
        'relative w-full overflow-hidden [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:size-full [&>iframe]:border-0 [&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover [&>video]:absolute [&>video]:inset-0 [&>video]:size-full [&>video]:object-cover',
        className,
      )}
    >
      {children}
    </div>
  )
}
