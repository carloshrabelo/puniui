import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMediaQuery, XL_QUERY } from '../../../hooks/use-media-query'

const breakpoints = [
  ['sm', '40rem', '(min-width: 40rem)'],
  ['md', '48rem', '(min-width: 48rem)'],
  ['lg', '64rem', '(min-width: 64rem)'],
  ['xl', '80rem', XL_QUERY],
  ['2xl', '96rem', '(min-width: 96rem)'],
] as const

function Row({ name, width, query }: { name: string; width: string; query: string }) {
  const matches = useMediaQuery(query)
  return (
    <tr className="border-b-2 border-border last:border-0">
      <td className="py-2 pr-4">
        <code>{name}:</code>
      </td>
      <td className="py-2 pr-4">
        {width} ({Number.parseFloat(width) * 16}px)
      </td>
      <td className={`py-2 font-bold ${matches ? 'text-success-ink' : 'text-muted-foreground'}`}>{matches ? 'matches' : 'no'}</td>
    </tr>
  )
}

const meta = {
  title: 'Customization/Theme/Breakpoints',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = {
  render: () => (
    <table className="w-full max-w-md text-left text-sm">
      <thead>
        <tr className="border-b-2 border-border text-xs text-muted-foreground uppercase">
          <th className="py-2 pr-4">Prefix</th>
          <th className="py-2 pr-4">From</th>
          <th className="py-2">Now</th>
        </tr>
      </thead>
      <tbody>
        {breakpoints.map(([name, width, query]) => (
          <Row key={name} name={name} width={width} query={query} />
        ))}
      </tbody>
    </table>
  ),
}

export const Responsive: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {['One', 'Two', 'Three', 'Four'].map((label) => (
        <div key={label} className="rounded-2xl border-2 border-border bg-card p-4 text-center text-sm font-bold">
          {label}
        </div>
      ))}
    </div>
  ),
}
