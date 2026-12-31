import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Select } from '../../src/components/ui/select'

const options = [
  { value: 'salsa', label: 'Salsa' },
  { value: 'samba', label: 'Samba' },
  { value: 'bachata', label: 'Bachata' },
  { value: 'kizomba', label: 'Kizomba', disabled: true },
] as const
type Value = (typeof options)[number]['value']

function Single({ onChange }: { onChange?: (value: Value) => void }) {
  const [value, setValue] = useState<Value | ''>('')
  return (
    <Select
      label="Style"
      placeholder="Pick a style"
      options={options}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

describe('Select', () => {
  it('is a combobox named by its label, showing the placeholder', () => {
    render(<Single />)
    const combobox = screen.getByRole('combobox', { name: /Style/ })
    expect(combobox.getAttribute('aria-expanded')).toBe('false')
    expect(combobox.textContent).toContain('Pick a style')
  })

  it('opens a listbox on click and picks an option', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: /Style/ }))
    expect(screen.getByRole('listbox')).toBeTruthy()
    await userEvent.click(screen.getByRole('option', { name: 'Bachata' }))
    expect(onChange).toHaveBeenCalledWith('bachata')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(screen.getByRole('combobox', { name: /Style/ }).textContent).toContain('Bachata')
  })

  it('works from the keyboard: ArrowDown opens, arrows move, Enter picks', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    screen.getByRole('combobox', { name: /Style/ }).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeTruthy()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('samba')
  })

  it('Esc closes without picking and keeps the focus on the field', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    const combobox = screen.getByRole('combobox', { name: /Style/ })
    combobox.focus()
    await userEvent.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onChange).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(combobox)
  })

  it('does not pick disabled options', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: /Style/ }))
    await userEvent.click(screen.getByRole('option', { name: 'Kizomba' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('multiple keeps the list open and toggles values', async () => {
    const onChange = vi.fn()
    function Multiple() {
      const [value, setValue] = useState<Value[]>([])
      return (
        <Select
          label="Styles"
          multiple
          options={options}
          value={value}
          onChange={(next) => {
            setValue(next)
            onChange(next)
          }}
        />
      )
    }
    render(<Multiple />)
    await userEvent.click(screen.getByRole('combobox', { name: /Styles/ }))
    await userEvent.click(screen.getByRole('option', { name: 'Salsa' }))
    await userEvent.click(screen.getByRole('option', { name: 'Bachata' }))
    expect(onChange).toHaveBeenLastCalledWith(['salsa', 'bachata'])
    expect(screen.getByRole('listbox')).toBeTruthy()
    await userEvent.click(screen.getByRole('option', { name: 'Salsa' }))
    expect(onChange).toHaveBeenLastCalledWith(['bachata'])
  })

  it('native renders the browser select', async () => {
    const onChange = vi.fn()
    render(<Select label="Style" native options={options} value="salsa" onChange={onChange} />)
    const select = screen.getByRole('combobox', { name: /Style/ }) as HTMLSelectElement
    expect(select.tagName).toBe('SELECT')
    await userEvent.selectOptions(select, 'samba')
    expect(onChange).toHaveBeenCalledWith('samba')
  })
})

describe('Select status', () => {
  it('announces that the search finds nothing', async () => {
    render(<Select label="Style" searchable options={[{ value: 'salsa', label: 'Salsa' }]} value="" onChange={() => {}} />)
    const status = screen.getByRole('status')
    expect(status.textContent).toBe('')
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.type(screen.getByRole('combobox', { name: 'Search' }), 'xyz')
    expect(status.textContent).toBe('No options')
  })
})
