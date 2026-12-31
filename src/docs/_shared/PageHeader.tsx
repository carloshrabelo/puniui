import { StatusTag } from './StatusTag'
import { NEW_TAG, type PageStatus, statusTagStyle } from './status'

interface PageHeaderProps {
  title: string
  /** Must match the status tag declared in the page's <Meta tags> (or its stories' meta). */
  status: PageStatus
  /** Shows a "New" tag. Must match the `new` tag of the page. */
  isNew?: boolean
  /** One-sentence summary shown under the title. */
  description?: string
}

export function PageHeader({ title, status, isNew = false, description }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="m-0 font-display text-4xl font-bold [overflow-wrap:anywhere]">{title}</h1>
        {isNew && <span style={statusTagStyle(NEW_TAG)}>New</span>}
        <StatusTag status={status} />
      </div>
      {description && <p className="mt-2 text-lg text-muted-foreground">{description}</p>}
    </header>
  )
}
