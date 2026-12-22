import { StatusTag } from './StatusTag'
import type { PageStatus } from './status'

interface PageHeaderProps {
  title: string
  /** Must match the status tag declared in the page's <Meta tags>. */
  status: PageStatus
}

export function PageHeader({ title, status }: PageHeaderProps) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <h1 style={{ margin: 0 }}>{title}</h1>
      <StatusTag status={status} />
    </header>
  )
}
