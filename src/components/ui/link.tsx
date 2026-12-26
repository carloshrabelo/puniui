import { cva, type VariantProps } from 'class-variance-authority'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

/** Classes of a text link. Also for your router's link: `<RouterLink className={linkVariants()} />`. */
export const linkVariants = cva(
  'cursor-pointer rounded-sm font-bold underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  {
    variants: {
      color: {
        primary: 'text-primary-ink hover:text-primary-ink/80',
        inherit: 'text-inherit',
        muted: 'text-muted-foreground hover:text-foreground',
      },
      underline: {
        always: 'underline decoration-2',
        hover: 'no-underline hover:underline hover:decoration-2',
        none: 'no-underline',
      },
    },
    defaultVariants: { color: 'primary', underline: 'always' },
  },
)

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color'> &
  VariantProps<typeof linkVariants> & {
    href: string
    /** Opens in a new tab, with an arrow icon and "(opens in a new tab)" for screen readers. */
    external?: boolean
    /** Text read after an external link. */
    externalText?: string
    /**
     * Renders the link with your router instead of `<a>`, e.g.
     * `render={({ href, ...props }) => <RouterLink to={href} {...props} />}`.
     */
    render?: (props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => ReactNode
  }

/** A text link in the theme's primary ink, underlined by default. */
export function Link({
  href,
  color,
  underline,
  external = false,
  externalText = '(opens in a new tab)',
  render,
  className,
  children,
  ...props
}: LinkProps) {
  const linkProps = {
    ...props,
    href,
    className: cn(linkVariants({ color, underline }), external && 'inline-flex items-center gap-1', className),
    ...(external && { target: '_blank', rel: 'noopener noreferrer' }),
    children: (
      <>
        {children}
        {external && (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-[0.9em] shrink-0"
            >
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
            <span className="sr-only"> {externalText}</span>
          </>
        )}
      </>
    ),
  }
  return render ? render(linkProps) : <a {...linkProps} />
}
