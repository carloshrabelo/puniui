import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from '../../src/components/ui/checkbox'

function Controlled() {
  const [checked, setChecked] = useState(false)
  return <Checkbox label="Beginners welcome" checked={checked} onChange={setChecked} />
}

describe('Checkbox', () => {
  it('is a native checkbox named by its label', () => {
    render(<Controlled />)
    expect((screen.getByRole('checkbox', { name: 'Beginners welcome' }) as HTMLInputElement).checked).toBe(false)
  })

  it('toggles from the box and from the label text', () => {
    render(<Controlled />)
    const box = screen.getByRole('checkbox') as HTMLInputElement
    fireEvent.click(box)
    expect(box.checked).toBe(true)
    fireEvent.click(screen.getByText('Beginners welcome'))
    expect(box.checked).toBe(false)
  })

  it('passes the new state and the event to onChange', () => {
    const onChange = vi.fn()
    render(<Checkbox label="Drinks" checked={false} onChange={onChange} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledWith(true, expect.anything())
  })

  it('sets the indeterminate state on the input', () => {
    render(<Checkbox label="Select all" indeterminate checked={false} onChange={() => {}} />)
    expect((screen.getByRole('checkbox') as HTMLInputElement).indeterminate).toBe(true)
  })

  it('does not change when disabled', async () => {
    const onChange = vi.fn()
    render(<Checkbox label="Drinks" disabled onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('without a label still has a name from aria-label', () => {
    render(<Checkbox aria-label="Select row" />)
    expect(screen.getByRole('checkbox', { name: 'Select row' })).toBeTruthy()
  })
})
