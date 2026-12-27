import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { RadioGroup } from '../../src/components/ui/radio-group'

const options = [
  { value: 'salsa', label: 'Salsa' },
  { value: 'bachata', label: 'Bachata' },
  { value: 'kizomba', label: 'Kizomba', disabled: true },
] as const

function Controlled(props: { error?: boolean; helperText?: string; required?: boolean }) {
  const [value, setValue] = useState<(typeof options)[number]['value'] | null>(null)
  return <RadioGroup label="Style" options={options} value={value} onChange={setValue} {...props} />
}

describe('RadioGroup', () => {
  it('is a radio group named by its legend', () => {
    render(<Controlled />)
    expect(screen.getByRole('radiogroup', { name: 'Style' })).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
  })

  it('selects the clicked option', () => {
    render(<Controlled />)
    fireEvent.click(screen.getByRole('radio', { name: 'Bachata' }))
    expect((screen.getByRole('radio', { name: 'Bachata' }) as HTMLInputElement).checked).toBe(true)
    expect((screen.getByRole('radio', { name: 'Salsa' }) as HTMLInputElement).checked).toBe(false)
  })

  it('calls onChange with the value', () => {
    const onChange = vi.fn()
    render(<RadioGroup label="Style" options={options} value={null} onChange={onChange} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Salsa' }))
    expect(onChange).toHaveBeenCalledWith('salsa')
  })

  it('disables single options', () => {
    render(<Controlled />)
    expect((screen.getByRole('radio', { name: 'Kizomba' }) as HTMLInputElement).disabled).toBe(true)
  })

  it('links the helper text and marks errors and required on the group', () => {
    render(<Controlled helperText="Pick one" error required />)
    const group = screen.getByRole('radiogroup', { name: 'Style' })
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-required')).toBe('true')
    const helper = document.getElementById(group.getAttribute('aria-describedby')!)
    expect(helper?.textContent).toContain('Pick one')
  })

  it('shares one name so the arrow keys move within the group', () => {
    render(<Controlled />)
    const names = new Set(screen.getAllByRole('radio').map((radio) => radio.getAttribute('name')))
    expect(names.size).toBe(1)
  })
})
