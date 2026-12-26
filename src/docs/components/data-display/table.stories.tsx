import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Chip } from '../../../components/ui/chip'
import { Table, TableCell, TableHeadCell } from '../../../components/ui/table'

type Row = { name: string; venue: string; style: string; price: number; going: number }

const rows: Row[] = [
  { name: 'Salsa night', venue: 'Miradouro', style: 'Salsa', price: 0, going: 48 },
  { name: 'Bachata workshop', venue: 'Rigueira Bar', style: 'Bachata', price: 15, going: 22 },
  { name: 'Kizomba social', venue: 'Damas', style: 'Kizomba', price: 8, going: 61 },
  { name: 'Forró at the park', venue: 'Jardim da Estrela', style: 'Forró', price: 0, going: 35 },
  { name: 'Zouk intensive', venue: 'Casa Independente', style: 'Zouk', price: 40, going: 12 },
]

const euro = (n: number) => (n === 0 ? 'Free' : `€${n}`)

function Body({ data }: { data: Row[] }) {
  return (
    <tbody>
      {data.map((row) => (
        <tr key={row.name}>
          <TableHeadCell scope="row">{row.name}</TableHeadCell>
          <TableCell>{row.venue}</TableCell>
          <TableCell>
            <Chip>{row.style}</Chip>
          </TableCell>
          <TableCell numeric>{euro(row.price)}</TableCell>
          <TableCell numeric>{row.going}</TableCell>
        </tr>
      ))}
    </tbody>
  )
}

const Head = () => (
  <thead>
    <tr>
      <TableHeadCell>Event</TableHeadCell>
      <TableHeadCell>Venue</TableHeadCell>
      <TableHeadCell>Style</TableHeadCell>
      <TableHeadCell numeric>Price</TableHeadCell>
      <TableHeadCell numeric>Going</TableHeadCell>
    </tr>
  </thead>
)

const meta = {
  title: 'Components/Data display/Table',
  component: Table,
  subcomponents: { TableCell, TableHeadCell },
  tags: ['beta'],
  args: { caption: 'Events this week', showCaption: false, size: 'medium', striped: false, stickyHeader: false },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'medium'] } },
  render: (args) => (
    <Table {...args}>
      <Head />
      <Body data={rows} />
    </Table>
  ),
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Dense: Story = { name: 'Small and striped', args: { size: 'small', striped: true, showCaption: true } }

type Key = 'name' | 'price' | 'going'

export const Sorting: Story = {
  render: function Render() {
    const [sort, setSort] = useState<{ key: Key; dir: 'ascending' | 'descending' }>({ key: 'going', dir: 'descending' })
    const sorted = [...rows].sort((a, b) => {
      const order =
        typeof a[sort.key] === 'number'
          ? (a[sort.key] as number) - (b[sort.key] as number)
          : String(a[sort.key]).localeCompare(String(b[sort.key]))
      return sort.dir === 'ascending' ? order : -order
    })
    const by = (key: Key) => ({
      sortDirection: sort.key === key ? sort.dir : ('none' as const),
      onSort: () => setSort({ key, dir: sort.key === key && sort.dir === 'ascending' ? 'descending' : 'ascending' }),
    })
    return (
      <Table caption="Events this week, sortable">
        <thead>
          <tr>
            <TableHeadCell {...by('name')}>Event</TableHeadCell>
            <TableHeadCell>Venue</TableHeadCell>
            <TableHeadCell>Style</TableHeadCell>
            <TableHeadCell numeric {...by('price')}>
              Price
            </TableHeadCell>
            <TableHeadCell numeric {...by('going')}>
              Going
            </TableHeadCell>
          </tr>
        </thead>
        <Body data={sorted} />
      </Table>
    )
  },
}

export const Sticky: Story = {
  name: 'Sticky header',
  render: () => (
    <Table caption="Events this month" stickyHeader containerClassName="max-h-64">
      <Head />
      <Body data={[...rows, ...rows.map((r) => ({ ...r, name: `${r.name} II` })), ...rows.map((r) => ({ ...r, name: `${r.name} III` }))]} />
    </Table>
  ),
}
