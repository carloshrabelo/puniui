import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMediaQuery, XL_QUERY } from '../../../hooks/use-media-query'
import { cn } from '../../../lib/utils'

const queries = [
  { name: 'sm (640px)', query: '(min-width: 40rem)' },
  { name: 'md (768px)', query: '(min-width: 48rem)' },
  { name: 'lg (1024px)', query: '(min-width: 64rem)' },
  { name: 'xl (1280px), XL_QUERY', query: XL_QUERY },
  { name: 'Dark colour scheme', query: '(prefers-color-scheme: dark)' },
  { name: 'Reduced motion', query: '(prefers-reduced-motion: reduce)' },
  { name: 'Touch screen', query: '(pointer: coarse)' },
]

function Row({ name, query }: { name: string; query: string }) {
  const matches = useMediaQuery(query)
  return (
    <li className="flex items-center justify-between gap-4 rounded-xl border-2 px-3 py-2 text-sm">
      <span>
        <span className="font-bold">{name}</span>
        <code className="ml-2 text-xs text-muted-foreground">{query}</code>
      </span>
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-xs font-bold',
          matches ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground',
        )}
      >
        {matches ? 'matches' : 'no'}
      </span>
    </li>
  )
}

/** Live results of a few media queries in this window. */
function MediaQueries({ extra }: { extra?: string }) {
  return (
    <ul className="m-0 flex max-w-xl list-none flex-col gap-2 p-0">
      {queries.map((item) => (
        <Row key={item.query} {...item} />
      ))}
      {extra && <Row name="Your query" query={extra} />}
    </ul>
  )
}

const meta = {
  title: 'Components/Utils/useMediaQuery',
  component: MediaQueries,
  tags: ['beta'],
  args: { extra: '(orientation: portrait)' },
} satisfies Meta<typeof MediaQueries>

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {}
