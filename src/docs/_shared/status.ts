import type { CSSProperties } from 'react'

/** Every documentation page carries exactly one of these statuses. */
export const PAGE_STATUSES = {
  todo: { label: 'To Do', color: '#6b7280', background: '#f3f4f6' },
  'in-progress': { label: 'In Progress', color: '#1d4ed8', background: '#dbeafe' },
  beta: { label: 'Beta', color: '#b45309', background: '#fef3c7' },
  done: { label: 'Done', color: '#15803d', background: '#dcfce7' },
} as const

export type PageStatus = keyof typeof PAGE_STATUSES
export type StatusTagSize = 'small' | 'medium'

/** A second tag, for a component added recently. Take it off after a release or two. */
export const NEW_TAG = 'new'

export function isPageStatus(value: string): value is PageStatus {
  return Object.hasOwn(PAGE_STATUSES, value)
}

/**
 * Plain style object for a status tag. Kept JSX-free so the Storybook manager,
 * which is bundled without the automatic JSX runtime, can use it too.
 */
export function statusTagStyle(status: PageStatus | typeof NEW_TAG, size: StatusTagSize = 'medium'): CSSProperties {
  const { color, background } = status === NEW_TAG ? { color: '#ffffff', background: '#6d3fd9' } : PAGE_STATUSES[status]
  const small = size === 'small'

  return {
    display: 'inline-block',
    padding: small ? '0 6px' : '2px 10px',
    borderRadius: 999,
    fontSize: small ? 10 : 12,
    fontWeight: 600,
    lineHeight: small ? '16px' : '20px',
    whiteSpace: 'nowrap',
    color,
    background,
  }
}
