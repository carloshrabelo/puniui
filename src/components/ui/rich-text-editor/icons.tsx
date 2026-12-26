// Icons of the editor's toolbar, drawn like the ones in ../icons.tsx (24px grid, round 2.25 strokes).
import type { SVGProps } from 'react'

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

type IconProps = SVGProps<SVGSVGElement>

export const BoldIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />
  </svg>
)

export const ItalicIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M10 5h8M6 19h8M14.5 5l-5 14" />
  </svg>
)

export const StrikeIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M4 12h16M16.5 7.5C16 5.9 14.3 5 12 5c-2.8 0-4.5 1.3-4.5 3.2 0 1.6 1 2.5 3 3.2M8 16.2c.6 1.7 2.2 2.8 4.2 2.8 2.9 0 4.6-1.3 4.6-3.3 0-.8-.3-1.5-.8-2" />
  </svg>
)

export const CodeIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" />
  </svg>
)

export const CodeBlockIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="m9 10-2 2 2 2M15 10l2 2-2 2" />
  </svg>
)

export const BulletListIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M10 6h10M10 12h10M10 18h10" />
    <circle cx="5" cy="6" r="1" fill="currentColor" />
    <circle cx="5" cy="12" r="1" fill="currentColor" />
    <circle cx="5" cy="18" r="1" fill="currentColor" />
  </svg>
)

export const NumberedListIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M11 6h9M11 12h9M11 18h9M4 5l1.5-1v5M4 14.5a1.5 1.5 0 1 1 2.6 1L4 19h3" />
  </svg>
)

export const QuoteIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M10 11H6.5a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 6.5 6h2A1.5 1.5 0 0 1 10 7.5V12c0 3-1.5 5-4.5 6M19 11h-3.5a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 15.5 6h2A1.5 1.5 0 0 1 19 7.5V12c0 3-1.5 5-4.5 6" />
  </svg>
)

export const AtIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <circle cx="12" cy="12" r="3.5" />
    <path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.4 6.8" />
  </svg>
)

export const HashIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M5 9h15M4 15h15M10 4 8 20M16 4l-2 16" />
  </svg>
)

export const UndoIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </svg>
)

export const RedoIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
  </svg>
)
