import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChoiceCards } from '../../src/components/ui/choice-cards'

const options = [
  { value: 'day', title: 'Day ticket', description: 'One day', end: '€25' },
  { value: 'pass', title: 'Full pass' },
]

describe('ChoiceCards', () => {
  it('is a radio group whose cards are named by their title and described by the rest', async () => {
    const onChange = vi.fn()
    render(<ChoiceCards label="Ticket" options={options} value="pass" onChange={onChange} />)
    expect(screen.getByRole('radiogroup', { name: 'Ticket' })).toBeTruthy()
    const day = screen.getByRole('radio', { name: 'Day ticket' })
    const ids = day.getAttribute('aria-describedby')!.split(' ')
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(['€25', 'One day'])
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Full pass' }).checked).toBe(true)
    await userEvent.click(screen.getByText('One day'))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('day')
  })

  it('with multiple, adds and removes values', async () => {
    const onChange = vi.fn()
    render(<ChoiceCards multiple label="Ticket" options={options} value={['pass']} onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Day ticket' }))
    expect(onChange).toHaveBeenLastCalledWith(['pass', 'day'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Full pass' }))
    expect(onChange).toHaveBeenLastCalledWith([])
  })
})
