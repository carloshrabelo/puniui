// Colour samples for the customization pages.
import { cn } from '../../lib/utils'

const isColour = (value: string) => /^#[0-9a-f]{3,8}$/i.test(value)

/** A small square of a colour value, with the value next to it. */
export function Swatch({ value, className }: { value?: string; className?: string }) {
  if (!value) return <span className="text-muted-foreground">—</span>
  return (
    <span className={cn('inline-flex items-center gap-2 font-mono text-xs', className)}>
      {isColour(value) && (
        <span aria-hidden="true" className="size-5 shrink-0 rounded-md border-2 border-black/10" style={{ background: value }} />
      )}
      {value}
    </span>
  )
}
