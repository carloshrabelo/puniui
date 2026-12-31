import type { Meta, StoryObj } from '@storybook/react-vite'
import { Fragment, useState } from 'react'
import { Chip } from '../../../components/ui/chip'
import { Button } from '../../../components/ui/button'
import { Table, TableCell, TableDetailRow, TableExpandCell, TableHeadCell } from '../../../components/ui/table'
import { TableSelectCell, TableSelectHeadCell, useTableSelection } from '../../../components/ui/table-selection'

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
  subcomponents: { TableCell, TableHeadCell, TableSelectCell, TableSelectHeadCell, TableExpandCell, TableDetailRow },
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

export const Selection: Story = {
  name: 'Selecting rows',
  render: function Render() {
    const { selected, clear, head, row, cell } = useTableSelection({
      keys: rows.map(({ name }) => name),
      disabledKeys: ['Zouk intensive'],
      defaultSelected: ['Salsa night'],
    })
    return (
      <div className="flex flex-col gap-3">
        <div className="flex min-h-9 items-center justify-between">
          <span role="status">{selected.length} selected</span>
          {selected.length > 0 && (
            <Button size="small" variant="ghost" onClick={clear}>
              Clear
            </Button>
          )}
        </div>
        <Table caption="Events to publish">
          <thead>
            <tr>
              <TableSelectHeadCell label="Select all events" {...head} />
              <TableHeadCell>Event</TableHeadCell>
              <TableHeadCell>Venue</TableHeadCell>
              <TableHeadCell numeric>Price</TableHeadCell>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, venue, price }) => (
              <tr key={name} {...row(name)}>
                <TableSelectCell label={`Select ${name}`} {...cell(name)} />
                <TableHeadCell scope="row">{name}</TableHeadCell>
                <TableCell>{venue}</TableCell>
                <TableCell numeric>{euro(price)}</TableCell>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    )
  },
}

export const Expandable: Story = {
  name: 'Rows with details',
  render: function Render() {
    const [open, setOpen] = useState<string | null>('Bachata workshop')
    return (
      <Table caption="Events this week, with details">
        <thead>
          <tr>
            <TableHeadCell>
              <span className="sr-only">Details</span>
            </TableHeadCell>
            <TableHeadCell>Event</TableHeadCell>
            <TableHeadCell>Venue</TableHeadCell>
            <TableHeadCell numeric>Price</TableHeadCell>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, venue, style, price, going }, index) => (
            <Fragment key={name}>
              <tr>
                <TableExpandCell
                  open={open === name}
                  onOpenChange={(next) => setOpen(next ? name : null)}
                  label={`Details of ${name}`}
                  controls={`event-details-${index}`}
                />
                <TableHeadCell scope="row">{name}</TableHeadCell>
                <TableCell>{venue}</TableCell>
                <TableCell numeric>{euro(price)}</TableCell>
              </tr>
              <TableDetailRow open={open === name} colSpan={4} id={`event-details-${index}`}>
                {style} for all levels, with a class in the first hour. {going} people are going.
              </TableDetailRow>
            </Fragment>
          ))}
        </tbody>
      </Table>
    )
  },
}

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
