import type { CSSProperties } from 'react'

/** Every documentation page carries exactly one of these statuses. */
export const PAGE_STATUSES = {
  todo: { label: 'To Do', color: '#6b7280', background: '#f3f4f6' },
  'in-progress': { label: 'In Progress', color: '#1d4ed8', background: '#dbeafe' },
  beta: { label: 'Beta', color: '#b45309', background: '#fef3c7' },
  done: { label: 'Done', color: '#15803d', background: '#dcfce7' },
} as const

export type PageStatus = keyof typeof PAGE_STATUSES

/** A second tag, for a component added recently. Take it off after a release or two. */
export const NEW_TAG = 'new'

export function isPageStatus(value: string): value is PageStatus {
  return Object.hasOwn(PAGE_STATUSES, value)
}

/**
 * The style of a status tag in the sidebar. Storybook's own UI has no Tailwind, so it cannot use the StatusTag of the
 * pages.
 */
export function statusTagStyle(status: PageStatus | typeof NEW_TAG): CSSProperties {
  const { color, background } = status === NEW_TAG ? { color: '#ffffff', background: '#6d3fd9' } : PAGE_STATUSES[status]
  return {
    display: 'inline-block',
    padding: '0 6px',
    borderRadius: 999,
    fontSize: 10,
    fontWeight: 600,
    lineHeight: '16px',
    whiteSpace: 'nowrap',
    color,
    background,
  }
}
