import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Table, TableDetailRow, TableExpandCell } from '../../src/components/ui/table'
import { TableSelectCell, TableSelectHeadCell, useTableSelection } from '../../src/components/ui/table-selection'

const keys = ['a', 'b', 'c', 'd']

function Selectable({ onChange }: { onChange: (selected: string[]) => void }) {
  const { head, row, cell } = useTableSelection({ keys, disabledKeys: ['c'], defaultSelected: ['other page'], onChange })
  return (
    <Table>
      <thead>
        <tr>
          <TableSelectHeadCell label="All" {...head} />
        </tr>
      </thead>
      <tbody>
        {keys.map((key) => (
          <tr key={key} {...row(key)}>
            <TableSelectCell label={key} {...cell(key)} />
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

const box = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name })

describe('Table selection', () => {
  it('selects a range with Shift, without the disabled rows', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Selectable onChange={onChange} />)
    await user.click(box('a'))
    expect(box('All').indeterminate).toBe(true)
    await user.keyboard('{Shift>}')
    await user.click(box('d'))
    await user.keyboard('{/Shift}')
    expect(onChange).toHaveBeenLastCalledWith(['other page', 'a', 'b', 'd'])
    expect(box('All').checked).toBe(true)
    expect(box('c').disabled).toBe(true)
  })

  it('selects all and none, and keeps the rows of other pages', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Selectable onChange={onChange} />)
    await user.click(box('All'))
    expect(onChange).toHaveBeenLastCalledWith(['other page', 'a', 'b', 'd'])
    await user.click(box('All'))
    expect(onChange).toHaveBeenLastCalledWith(['other page'])
  })
})

describe('Table details', () => {
  it('opens and closes the row after it', async () => {
    const user = userEvent.setup()
    function Example() {
      const [open, setOpen] = useState(false)
      return (
        <Table>
          <tbody>
            <tr>
              <TableExpandCell open={open} onOpenChange={setOpen} label="Details" controls="details" />
            </tr>
            <TableDetailRow open={open} colSpan={1} id="details">
              Doors at nine
            </TableDetailRow>
          </tbody>
        </Table>
      )
    }
    render(<Example />)
    const button = screen.getByRole('button', { name: 'Details' })
    expect(screen.queryByText('Doors at nine')).toBeNull()
    await user.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById(button.getAttribute('aria-controls') ?? '')?.textContent).toBe('Doors at nine')
    await user.click(button)
    expect(screen.queryByText('Doors at nine')).toBeNull()
  })
})
