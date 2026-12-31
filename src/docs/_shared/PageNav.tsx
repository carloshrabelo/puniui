import { Card, CardActionArea } from '../../components/ui/card'
import { CaretLeftIcon, CaretRightIcon } from '../../components/ui/icons'
import { cn } from '../../lib/utils'
import { useDocsLink } from './mdx-components'

export type DocsPage = { id: string; title: string }

function PageCard({ page, next = false }: { page: DocsPage; next?: boolean }) {
  const link = useDocsLink(`?path=/docs/${page.id}`)
  const Caret = next ? CaretRightIcon : CaretLeftIcon
  return (
    <Card className={cn('flex items-center gap-3', next && 'flex-row-reverse sm:col-start-2')}>
      <Caret className="size-5 shrink-0 text-muted-foreground" />
      <CardActionArea {...link} className={cn('min-w-0 flex-1', next && 'text-right')}>
        <span className="block text-xs text-muted-foreground">{next ? 'Next' : 'Previous'}</span>
        <span className="block truncate font-bold text-primary-ink">{page.title.split('/').at(-1)}</span>
      </CardActionArea>
    </Card>
  )
}

/** Links to the pages before and after this one, in the order of the sidebar. */
export function PageNav({ pages, current }: { pages: readonly DocsPage[]; current: string }) {
  const at = pages.findIndex((page) => page.id === current)
  if (at === -1) return null
  const [previous, next] = [pages[at - 1], pages[at + 1]]
  return (
    <nav aria-label="Previous and next page" className="sb-unstyled mt-12 grid gap-3 sm:grid-cols-2">
      {previous && <PageCard page={previous} />}
      {next && <PageCard page={next} next />}
    </nav>
  )
}
