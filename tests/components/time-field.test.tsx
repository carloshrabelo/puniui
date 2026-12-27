import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { TimeField, type TimeFieldProps } from '../../src/components/ui/time-field'
import type { IsoTime } from '../../src/lib/dates'

function Controlled({ initial = null, ...props }: Partial<TimeFieldProps> & { initial?: IsoTime | null }) {
  const [value, setValue] = useState<IsoTime | null>(initial)
  return (
    <>
      <TimeField label="Class starts" {...props} value={value} onChange={setValue} />
      <output data-testid="value">{value ?? 'null'}</output>
    </>
  )
}

const option = (column: string, text: string) =>
  screen.getByRole('listbox', { name: column }).querySelector<HTMLElement>(`[role=option]:nth-child(${Number(text) + 1})`)!

describe('TimeField min and max', () => {
  it('disables hours and minutes outside the range', async () => {
    render(<Controlled min="18:30" max="22:00" initial="19:00" />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose a time' }))
    expect(option('Hours', '17').getAttribute('aria-disabled')).toBe('true')
    expect(option('Hours', '18').getAttribute('aria-disabled')).toBeNull()
    expect(option('Hours', '23').getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(option('Hours', '18'))
    // 18:00 is before 18:30, so the pick moves to the closer limit.
    expect(screen.getByTestId('value').textContent).toBe('18:30')
    expect(option('Minutes', '15').getAttribute('aria-disabled')).toBe('true')
    expect(option('Minutes', '45').getAttribute('aria-disabled')).toBeNull()
  })

  it('ignores clicks on disabled options', async () => {
    render(<Controlled min="18:00" max="22:00" initial="19:00" />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose a time' }))
    await userEvent.click(option('Hours', '9'))
    expect(screen.getByTestId('value').textContent).toBe('19:00')
  })

  it('allows a range that crosses midnight', async () => {
    render(<Controlled min="22:00" max="04:00" initial="23:00" />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose a time' }))
    expect(option('Hours', '2').getAttribute('aria-disabled')).toBeNull()
    expect(option('Hours', '12').getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(option('Hours', '1'))
    expect(screen.getByTestId('value').textContent).toBe('01:00')
  })

  it('marks a typed time outside the range as invalid and blocks the form', async () => {
    render(<Controlled min="18:00" max="22:00" />)
    const input = screen.getByRole('textbox', { name: 'Class starts' })
    await userEvent.type(input, '23:15{Enter}')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Choose a time between 18:00 and 22:00.')).toBeTruthy()
    expect((input as HTMLInputElement).validity.valid).toBe(false)
    await userEvent.clear(input)
    await userEvent.type(input, '20:00{Enter}')
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect((input as HTMLInputElement).validity.valid).toBe(true)
  })

  it('skips disabled hours with the arrow keys', async () => {
    render(<Controlled min="20:00" max="21:00" initial="21:00" />)
    await userEvent.click(screen.getByRole('button', { name: 'Choose a time' }))
    option('Hours', '21').focus()
    await userEvent.keyboard('{ArrowDown}')
    // 22 and later are outside: the focus and value stay on 21.
    expect(screen.getByTestId('value').textContent).toBe('21:00')
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByTestId('value').textContent).toBe('20:00')
  })
})
