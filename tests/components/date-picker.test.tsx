import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DatePicker } from '../../src/components/ui/date/date-picker'

const today = '2026-12-27'
const day = (iso: string) => document.querySelector<HTMLButtonElement>(`button[data-day="${iso}"]`)!
const focusedDay = () => (document.activeElement as HTMLElement | null)?.dataset.day

describe('DatePicker', () => {
  it('formats typed digits with the locale mask and reports an ISO value', async () => {
    const onChange = vi.fn()
    render(<DatePicker label="Date" locale="en-US" today={today} onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Date' }) as HTMLInputElement
    await userEvent.type(input, '12252026')
    expect(input.value).toBe('12/25/2026')
    await userEvent.tab()
    expect(onChange).toHaveBeenLastCalledWith('2026-12-25', ['2026-12-25'])
  })

  it('shows the invalid message for a day that does not exist', async () => {
    render(<DatePicker label="Date" locale="en-US" today={today} invalidDateMessage="Not a valid date" />)
    const input = screen.getByRole('textbox', { name: 'Date' })
    await userEvent.type(input, '02312026')
    await userEvent.tab()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Not a valid date')).toBeTruthy()
  })

  it('the calendar button opens the calendar, a click picks a day and closes it', async () => {
    const onChange = vi.fn()
    render(<DatePicker label="Date" locale="en-US" today={today} onChange={onChange} calendarButtonLabel="Choose date" />)
    await userEvent.click(screen.getByRole('button', { name: /Choose date/ }))
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeTruthy()
    await userEvent.click(day('2026-12-11'))
    expect(onChange).toHaveBeenLastCalledWith('2026-12-11', ['2026-12-11'])
    expect(screen.queryByRole('grid')).toBeNull()
  })

  it('inline: the arrow keys, Home/End and PageUp move the focused day', async () => {
    render(<DatePicker label="Date" locale="en-US" today={today} inline defaultValue="2026-12-16" />)
    day('2026-12-16').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedDay()).toBe('2026-12-17')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusedDay()).toBe('2026-12-24')
    await userEvent.keyboard('{ArrowLeft}{ArrowUp}')
    expect(focusedDay()).toBe('2026-12-16')
    await userEvent.keyboard('{PageUp}')
    expect(focusedDay()).toBe('2026-11-16')
    expect(screen.getByRole('grid', { name: 'November 2026' })).toBeTruthy()
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}')
    expect(focusedDay()).toBe('2027-11-16')
  })

  it('inline: PageDown keeps the day inside a shorter month', async () => {
    render(<DatePicker label="Date" locale="en-US" today={today} inline defaultValue="2027-01-31" />)
    day('2027-01-31').focus()
    await userEvent.keyboard('{PageDown}')
    expect(focusedDay()).toBe('2027-02-28')
  })

  it('inline: Enter picks the focused day', async () => {
    const onChange = vi.fn()
    render(<DatePicker label="Date" locale="en-US" today={today} inline defaultValue="2026-12-16" onChange={onChange} />)
    day('2026-12-16').focus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(onChange).toHaveBeenLastCalledWith('2026-12-17', ['2026-12-17'])
    expect(day('2026-12-17').getAttribute('aria-selected')).toBe('true')
  })

  it('range: two clicks pick a start and an end, announced in between', async () => {
    const onChange = vi.fn()
    render(
      <DatePicker
        label="Stay"
        locale="en-US"
        today={today}
        inline
        selectionMode="range"
        onChange={onChange}
        rangeEndMessage="Choose an end date."
      />,
    )
    await userEvent.click(day('2026-12-11'))
    // An unfinished range is not a value yet: nothing with both ends is reported.
    expect(onChange).not.toHaveBeenCalledWith(expect.stringContaining(','), expect.anything())
    expect(document.body.textContent).toContain('Choose an end date.')
    await userEvent.click(day('2026-12-17'))
    expect(onChange).toHaveBeenLastCalledWith('2026-12-11,2026-12-17', ['2026-12-11', '2026-12-17'])
  })

  it('multiple: clicking a day again removes it', async () => {
    const onChange = vi.fn()
    render(<DatePicker label="Days" locale="en-US" today={today} inline selectionMode="multiple" onChange={onChange} />)
    await userEvent.click(day('2026-12-01'))
    await userEvent.click(day('2026-12-03'))
    expect(onChange).toHaveBeenLastCalledWith('2026-12-01,2026-12-03', ['2026-12-01', '2026-12-03'])
    await userEvent.click(day('2026-12-01'))
    expect(onChange).toHaveBeenLastCalledWith('2026-12-03', ['2026-12-03'])
  })

  it('days outside min and max cannot be picked', async () => {
    const onChange = vi.fn()
    render(<DatePicker label="Date" locale="en-US" today={today} inline min="2026-12-10" max="2026-12-20" onChange={onChange} />)
    expect(day('2026-12-05').getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(day('2026-12-05'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('submits the ISO value with a form', () => {
    const { container } = render(
      <form>
        <DatePicker label="Date" locale="en-US" today={today} name="date" defaultValue="2026-12-27" />
      </form>,
    )
    const data = new FormData(container.querySelector('form')!)
    expect(data.get('date')).toBe('2026-12-27')
  })

  it('a form reset goes back to the default value', async () => {
    const { container } = render(
      <form>
        <DatePicker label="Date" locale="en-US" today={today} name="date" defaultValue="2026-12-27" inline />
      </form>,
    )
    await userEvent.click(day('2026-12-01'))
    const form = container.querySelector('form')!
    expect(new FormData(form).get('date')).toBe('2026-12-01')
    fireEvent.reset(form)
    await screen.findByText(/December 2026/)
    expect(new FormData(form).get('date')).toBe('2026-12-27')
  })
})

describe('DatePicker getDayMark', () => {
  it('adds what the mark means to the name of the day', () => {
    render(
      <DatePicker label="Date" locale="en-US" today={today} inline getDayMark={(iso) => (iso === '2026-12-11' ? '2 events' : undefined)} />,
    )
    expect(day('2026-12-11').getAttribute('aria-label')).toMatch(/December 11, 2026, 2 events$/)
    expect(day('2026-12-12').getAttribute('aria-label')).toMatch(/2026$/)
  })
})
