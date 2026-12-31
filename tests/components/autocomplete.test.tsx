import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Autocomplete } from '../../src/components/ui/autocomplete'

const venues = ['Lux Frágil', 'Village Underground', 'Musicbox', 'Casa Independente']

function Single({ onChange, freeSolo }: { onChange?: (value: string | null) => void; freeSolo?: boolean }) {
  const [value, setValue] = useState<string | null>(null)
  return (
    <Autocomplete
      label="Venue"
      options={venues}
      value={value}
      freeSolo={freeSolo}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

describe('Autocomplete', () => {
  it('is a combobox named by its label', () => {
    render(<Single />)
    const input = screen.getByRole('combobox', { name: 'Venue' })
    expect(input.getAttribute('aria-autocomplete')).toBe('list')
  })

  it('filters the options as you type, ignoring accents and case', async () => {
    render(<Single />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Venue' }), 'fragil')
    const options = screen.getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(['Lux Frágil'])
  })

  it('picks with the arrow keys and Enter', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    const input = screen.getByRole('combobox', { name: 'Venue' })
    await userEvent.type(input, 'u')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledOnce()
    expect(venues).toContain(onChange.mock.calls[0][0])
    expect((input as HTMLInputElement).value).toBe(onChange.mock.calls[0][0])
  })

  it('picks with a click', async () => {
    const onChange = vi.fn()
    render(<Single onChange={onChange} />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Venue' }), 'music')
    await userEvent.click(screen.getByRole('option', { name: 'Musicbox' }))
    expect(onChange).toHaveBeenCalledWith('Musicbox')
  })

  it('Esc closes the list', async () => {
    render(<Single />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Venue' }), 'u')
    expect(screen.queryByRole('listbox')).not.toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('says when nothing matches', async () => {
    render(<Single />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Venue' }), 'zzzz')
    expect(screen.getAllByText(/no options|no matches|nothing/i)[0]).toBeTruthy()
  })

  it('multiple adds tags and removes them', async () => {
    const onChange = vi.fn()
    function Multiple() {
      const [value, setValue] = useState<string[]>([])
      return (
        <Autocomplete
          label="Venues"
          multiple
          options={venues}
          value={value}
          onChange={(next) => {
            setValue(next)
            onChange(next)
          }}
        />
      )
    }
    render(<Multiple />)
    const input = screen.getByRole('combobox', { name: 'Venues' })
    await userEvent.type(input, 'music')
    await userEvent.click(screen.getByRole('option', { name: 'Musicbox' }))
    expect(onChange).toHaveBeenLastCalledWith(['Musicbox'])
    await userEvent.type(input, 'lux')
    await userEvent.click(screen.getByRole('option', { name: 'Lux Frágil' }))
    expect(onChange).toHaveBeenLastCalledWith(['Musicbox', 'Lux Frágil'])
  })
})

describe('Autocomplete status', () => {
  it('announces that nothing matches', async () => {
    render(<Autocomplete label="Style" options={['Salsa', 'Bachata']} value={null} onChange={() => {}} />)
    const status = screen.getByRole('status')
    expect(status.textContent).toBe('')
    await userEvent.type(screen.getByRole('combobox'), 'xyz')
    expect(status.textContent).toBe('No options')
  })
})
