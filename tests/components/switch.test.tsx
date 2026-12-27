import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Switch } from '../../src/components/ui/switch'

afterEach(cleanup)

function Controlled({ disabled }: { disabled?: boolean }) {
  const [checked, setChecked] = useState(false)
  return <Switch checked={checked} onChange={setChecked} label="Notify me" disabled={disabled} />
}

describe('Switch', () => {
  it('is a switch named by its label', () => {
    render(<Controlled />)
    const control = screen.getByRole('switch', { name: 'Notify me' })
    expect(control.getAttribute('aria-checked')).toBe('false')
  })

  it('toggles when the switch or its label is clicked', () => {
    render(<Controlled />)
    const control = screen.getByRole('switch', { name: 'Notify me' })
    fireEvent.click(control)
    expect(control.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(screen.getByText('Notify me'))
    expect(control.getAttribute('aria-checked')).toBe('false')
  })

  it('does not call onChange when disabled', () => {
    const onChange = vi.fn()
    render(<Switch checked={false} onChange={onChange} label="Notify me" disabled />)
    fireEvent.click(screen.getByRole('switch', { name: 'Notify me' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('takes its name from another element with labelledBy', () => {
    render(
      <>
        <span id="dark-mode">Dark mode</span>
        <Switch checked onChange={() => {}} labelledBy="dark-mode" />
      </>,
    )
    expect(screen.getByRole('switch', { name: 'Dark mode' }).getAttribute('aria-checked')).toBe('true')
  })
})
