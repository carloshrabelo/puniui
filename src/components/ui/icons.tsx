// Small built-in icons, so the components do not depend on an icon library.
import type { SVGProps } from 'react'

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export const CaretLeftIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

export const CaretRightIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)

export const CalendarIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} strokeWidth={1.75} {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
)

export const CaretDownIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <path d="M5 9l7 7 7-7" />
  </svg>
)

export const CaretDoubleLeftIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <path d="M12 5l-7 7 7 7M19 5l-7 7 7 7" />
  </svg>
)

export const CaretDoubleRightIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <path d="M12 5l7 7-7 7M5 5l7 7-7 7" />
  </svg>
)

export const CheckIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} strokeWidth={3.5} {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

export const MinusIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} strokeWidth={3.5} {...props}>
    <path d="M6 12h12" />
  </svg>
)

export const PlusIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} strokeWidth={3} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const XIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} strokeWidth={2.75} {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

const starPath = 'M12 2.8l2.85 5.78 6.37.93-4.61 4.49 1.09 6.35L12 17.35l-5.7 3 1.09-6.35-4.61-4.49 6.37-.93z'

export const StarIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" {...props}>
    <path d={starPath} />
  </svg>
)

export const MagnifyingGlassIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg aria-hidden="true" {...base} {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
)
