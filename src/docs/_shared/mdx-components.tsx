import { DocsContext } from '@storybook/addon-docs/blocks'
import { type ComponentProps, isValidElement, type ReactNode, useContext } from 'react'
import { NAVIGATE_URL } from 'storybook/internal/core-events'
import { Alert } from '../../components/ui/alert'
import { Link } from '../../components/ui/link'
import { Table, TableCell, TableHeadCell, type TableCellProps, type TableHeadCellProps } from '../../components/ui/table'
import { Source } from './Source'

/** The page is in an iframe: a click on a link to another page asks Storybook to go there. */
export function useDocsLink(href: string) {
  const { channel } = useContext(DocsContext)
  return {
    // From the iframe's own address, "?path=…" alone would open the page without Storybook around it.
    href: href.startsWith('?') ? `./${href}` : href,
    onClick: (event: React.MouseEvent) => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (!href.startsWith('#')) event.preventDefault()
      channel.emit(NAVIGATE_URL, href)
    },
  }
}

function PageLink({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <Link {...useDocsLink(href)} className="sb-unstyled">
      {children}
    </Link>
  )
}

function DocsLink({ href = '', children, ...props }: Omit<ComponentProps<'a'>, 'color'>) {
  if (href.startsWith('?') || href.startsWith('#')) return <PageLink href={href}>{children}</PageLink>
  // A file of the site, e.g. a logo to download.
  if (!/^https?:/.test(href)) {
    return (
      <Link {...props} href={href} className="sb-unstyled">
        {children}
      </Link>
    )
  }
  return (
    // Inline, so a long link still wraps in the middle of a sentence.
    <Link href={href} external className="sb-unstyled inline [&>svg]:ml-0.5 [&>svg]:inline">
      {children}
    </Link>
  )
}

/** A fenced code block: a <pre> with a <code> that carries the language in its class. */
function DocsPre({ children }: ComponentProps<'pre'>) {
  const { className, children: code } = isValidElement<ComponentProps<'code'>>(children) ? children.props : {}
  return (
    <Source language={(className?.replace('language-', '') ?? 'text') as 'tsx'} code={typeof code === 'string' ? code.trimEnd() : ''} />
  )
}

/** What the Markdown of the docs pages turns into. `sb-unstyled` keeps Storybook's own styles out. */
export const mdxComponents = {
  a: DocsLink,
  pre: DocsPre,
  // The `!` are for Storybook's own style of code inside a paragraph or a list, which `sb-unstyled` does not stop.
  code: ({ children }: ComponentProps<'code'>) => (
    <code className="sb-unstyled m-0! rounded-md! border! border-border! bg-muted! px-1! py-px! font-mono text-[0.875em]! leading-normal! wrap-anywhere whitespace-normal! text-foreground!">
      {children}
    </code>
  ),
  table: ({ children }: ComponentProps<'table'>) => (
    <div className="sb-unstyled my-6">
      <Table size="small">{children}</Table>
    </div>
  ),
  th: (props: TableHeadCellProps) => <TableHeadCell {...props} />,
  td: (props: TableCellProps) => <TableCell {...props} />,
  // A tip or a caution, set apart from the text.
  blockquote: ({ children }: ComponentProps<'blockquote'>) => (
    <Alert color="info" role="note" className="sb-unstyled my-6 [&_p]:m-0">
      {children}
    </Alert>
  ),
}
