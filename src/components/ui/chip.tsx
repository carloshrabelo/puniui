import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { focusRing } from './button'

const base = 'inline-flex shrink-0 items-center px-3 text-xs whitespace-nowrap'

// 3D depth: a darker base in the chip's own colour (an inset shadow, not a grey shadow underneath). The text moves
// up 3px to stay centred on the top part.
const depth = 'pb-[3px] shadow-[inset_0_-3px_0_rgb(0_0_0/0.22)]'
// Neutral chip: the base in the border colour.
const depthNeutral = 'pb-[3px] shadow-[inset_0_-3px_0_var(--border)]'
// Sinks when pressed, like the buttons.
const press = 'active:translate-y-px active:pb-0 active:shadow-none'

const neutralColors = 'bg-neutral text-neutral-foreground'

type ChipContentProps = {
  /** Decorative icon or emoji before the text. */
  icon?: ReactNode
  children: ReactNode
  /** Background and text classes, e.g. `bg-red-700 text-white`. Without them the chip is neutral. */
  colors?: string
}

function ChipContent({ icon, children }: Pick<ChipContentProps, 'icon' | 'children'>) {
  return (
    <>
      {icon && (
        <span aria-hidden="true" className="mr-1">
          {icon}
        </span>
      )}
      {children}
    </>
  )
}

export type ChipProps = ChipContentProps & { className?: string }

/** Read-only chip, 28px tall. */
export function Chip({ icon, children, colors, className }: ChipProps) {
  return (
    <span className={cn(base, 'h-7 rounded-xl font-bold', colors ? depth : depthNeutral, colors ?? neutralColors, className)}>
      <ChipContent icon={icon}>{children}</ChipContent>
    </span>
  )
}

export type ToggleChipProps = ChipContentProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> & {
    pressed: boolean
    /** `group`: a chip for a whole group of options, with squarer corners and heavier text. */
    variant?: 'default' | 'group'
  }

/** Selectable filter chip, 32px tall. Unselected, it is neutral with a border. */
export function ToggleChip({ icon, children, colors, pressed, variant = 'default', className, ...props }: ToggleChipProps) {
  const shape = variant === 'group' ? 'rounded-lg font-extrabold tracking-wide' : 'rounded-xl font-bold'
  // Selected, the border turns transparent instead of disappearing, so both states have the same size.
  const state = pressed
    ? cn('border border-transparent', colors ?? neutralColors, colors ? depth : depthNeutral)
    : cn('border border-border bg-card text-muted-foreground hover:text-foreground', depthNeutral)
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        base,
        'h-8 cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0',
        press,
        focusRing,
        shape,
        state,
        className,
      )}
      {...props}
    >
      <ChipContent icon={icon}>{children}</ChipContent>
    </button>
  )
}
