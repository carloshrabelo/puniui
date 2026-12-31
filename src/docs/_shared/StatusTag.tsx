import { Tag } from '../../components/ui/tag'
import { NEW_TAG, PAGE_STATUSES, type PageStatus } from './status'

// The theme's colours, readable in both modes. The sidebar has its own (statusTagStyle), as it cannot use Tailwind.
const colours: Record<PageStatus, string> = {
  todo: '',
  'in-progress': 'border-info/40 bg-info/10 text-info-ink',
  beta: 'border-warning/60 bg-warning/15 text-warning-ink',
  done: 'border-success/40 bg-success/10 text-success-ink',
}

export function StatusTag({ status }: { status: PageStatus | typeof NEW_TAG }) {
  if (status === NEW_TAG) return <Tag value="New" color="primary" />
  return <Tag value={PAGE_STATUSES[status].label} className={colours[status]} />
}
