import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

// 3D buttons: a 2px border and a solid base underneath that disappears when pressed, so the button sinks.
const press = 'active:translate-y-1 active:shadow-none'

const variant = {
  primary: `border-2 border-primary-shadow bg-primary text-primary-foreground shadow-[0_4px_0_var(--primary-shadow)] hover:brightness-105 ${press}`,
  secondary: `border-2 border-border bg-secondary text-secondary-foreground shadow-[0_4px_0_var(--border)] hover:bg-accent ${press}`,
  ghost: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
  // Toolbar button with the card frame (2px border, 4px base). Pressed or expanded, it turns primary.
  tool: [
    'rounded-2xl border-2 border-b-4 border-border bg-card text-card-foreground hover:bg-accent active:translate-y-0.5 active:border-b-2',
    'aria-pressed:border-primary aria-pressed:border-b-primary-shadow aria-pressed:bg-primary aria-pressed:text-primary-foreground',
    'aria-expanded:border-primary aria-expanded:border-b-primary-shadow aria-expanded:bg-primary aria-expanded:text-primary-foreground',
  ].join(' '),
}

/** Classes of the text button. Also for links that look like buttons: `<a className={buttonVariants()}>`. */
export const buttonVariants = cva(
  `inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold tracking-wide uppercase transition disabled:cursor-default disabled:opacity-60 ${focusRing}`,
  { variants: { variant }, defaultVariants: { variant: 'primary' } },
)

export const iconButtonVariants = cva(
  `inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl transition disabled:cursor-default disabled:opacity-60 ${focusRing}`,
  { variants: { variant }, defaultVariants: { variant: 'ghost' } },
)

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>

/** Button with text, 44px tall. */
export function Button({ variant, type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />
}

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> &
  VariantProps<typeof iconButtonVariants> & {
    /** Accessible name and native tooltip: the button only shows the icon. */
    label: string
    icon: ReactNode
  }

/** Icon-only button with a 44 × 44px touch target. */
export function IconButton({ label, icon, variant, type = 'button', className, ...props }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} title={label} className={cn(iconButtonVariants({ variant }), className)} {...props}>
      {icon}
    </button>
  )
}
