import { PAGE_STATUSES, statusTagStyle, type PageStatus, type StatusTagSize } from './status'

interface StatusTagProps {
  status: PageStatus
  size?: StatusTagSize
}

export function StatusTag({ status, size = 'medium' }: StatusTagProps) {
  return <span style={statusTagStyle(status, size)}>{PAGE_STATUSES[status].label}</span>
}
