import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from '../../src/components/ui/date/date-range-picker'

const today = '2026-12-27'
const day = (iso: string) => document.querySelector<HTMLButtonElement>(`button[data-day="${iso}"]`)!

describe('DateRangePicker', () => {
  it('reports the period once both typed days are valid and in order', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker startLabel="From" endLabel="To" locale="en-US" today={today} onChange={onChange} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'From' }), '12102026')
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.type(screen.getByRole('textbox', { name: 'To' }), '12202026')
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-10', '2026-12-20'])
  })

  it('shows the order message when the end comes before the start', async () => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        startLabel="From"
        endLabel="To"
        locale="en-US"
        today={today}
        onChange={onChange}
        rangeOrderMessage="End before start"
      />,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'From' }), '12202026')
    const end = screen.getByRole('textbox', { name: 'To' })
    await userEvent.type(end, '12102026')
    await userEvent.tab()
    expect(onChange).not.toHaveBeenCalled()
    expect(end.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('End before start')).toBeTruthy()
  })

  it('from the start button, two clicks pick the period and close the calendar', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker locale="en-US" today={today} onChange={onChange} startCalendarLabel="Pick start" />)
    await userEvent.click(screen.getByRole('button', { name: 'Pick start' }))
    await userEvent.click(day('2026-12-28'))
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.click(day('2026-12-30'))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-28', '2026-12-30'])
    expect(screen.queryByRole('grid')).toBeNull()
  })

  it('from the end button, the start is kept and one click picks the end', async () => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        locale="en-US"
        today={today}
        defaultValue={['2026-12-10', '2026-12-12']}
        onChange={onChange}
        endCalendarLabel="Pick end"
      />,
    )
    const button = screen.getByRole('button', { name: 'Pick end' })
    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    await userEvent.click(day('2026-12-24'))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-10', '2026-12-24'])
    expect((screen.getByRole('textbox', { name: 'End date' }) as HTMLInputElement).value).toBe('12/24/2026')
  })

  it('with a period, the start button changes only the start and the end button only the end', async () => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        locale="en-US"
        today={today}
        defaultValue={['2026-12-10', '2026-12-20']}
        onChange={onChange}
        startCalendarLabel="Pick start"
        endCalendarLabel="Pick end"
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Pick start' }))
    await userEvent.click(day('2026-12-05'))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-05', '2026-12-20'])
    expect(screen.queryByRole('grid')).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Pick end' }))
    await userEvent.click(day('2026-12-15'))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-05', '2026-12-15'])
  })

  it('a start after the end begins a new period and waits for its end', async () => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        locale="en-US"
        today={today}
        defaultValue={['2026-12-10', '2026-12-20']}
        onChange={onChange}
        startCalendarLabel="Pick start"
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Pick start' }))
    await userEvent.click(day('2026-12-24'))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeTruthy()
    await userEvent.click(day('2026-12-28'))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-24', '2026-12-28'])
  })

  it('the end button focuses the end day, in its month, even months after the start', async () => {
    render(<DateRangePicker locale="en-US" today={today} defaultValue={['2026-12-10', '2027-06-25']} endCalendarLabel="Pick end" />)
    await userEvent.click(screen.getByRole('button', { name: 'Pick end' }))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect((document.activeElement as HTMLElement | null)?.dataset.day).toBe('2027-06-25')
    expect(screen.getByRole('grid', { name: 'June 2027' })).toBeTruthy()
  })

  it('a preset sets both fields', async () => {
    const onChange = vi.fn()
    render(
      <DateRangePicker
        locale="en-US"
        today={today}
        onChange={onChange}
        startCalendarLabel="Pick start"
        presets={[{ label: 'Next week', value: ['2026-12-28', '2027-01-03'] }]}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Pick start' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next week' }))
    expect(onChange).toHaveBeenLastCalledWith(['2026-12-28', '2027-01-03'])
    expect((screen.getByRole('textbox', { name: 'Start date' }) as HTMLInputElement).value).toBe('12/28/2026')
  })

  it('Tab after the last button of the calendar closes it and goes on after the fields', async () => {
    // jsdom has no layout, so every element counts as visible here.
    const parent = vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockReturnValue(document.body)
    render(
      <>
        <DateRangePicker startLabel="From" endLabel="To" locale="en-US" today={today} startCalendarLabel="Start calendar" />
        <button type="button">Search</button>
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Start calendar' }))
    for (let i = 0; i < 9 && screen.queryByRole('dialog'); i++) await userEvent.tab()
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Search'))
    parent.mockRestore()
  })
})
