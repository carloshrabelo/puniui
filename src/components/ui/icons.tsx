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
