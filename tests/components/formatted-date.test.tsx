import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FormattedDate, formatRelative } from '../../src/components/ui/formatted-date'

const at = (text: string) => new Date(text).getTime()
const now = at('2027-06-12T12:00:00Z')

describe('formatRelative', () => {
  it.each([
    ['2027-06-12T11:59:30Z', 'now'],
    ['2027-06-12T11:55:00Z', '5 minutes ago'],
    ['2027-06-12T15:10:00Z', 'in 3 hours'],
    // Less than 48 hours, but two calendar days.
    ['2027-06-10T20:00:00Z', '2 days ago'],
    ['2027-06-11T08:00:00Z', 'yesterday'],
  ])('%s is %s', (time, text) => {
    expect(formatRelative(at(time), now, 'en', 'UTC')).toBe(text)
  })

  it('counts the days in the time zone', () => {
    // 13 June, 09:00 in Tokyo; the moment is 11 June there.
    expect(formatRelative(at('2027-06-11T10:00:00Z'), at('2027-06-13T00:00:00Z'), 'en', 'Asia/Tokyo')).toBe('2 days ago')
  })
})

describe('FormattedDate', () => {
  it('writes the moment in the time zone and keeps it in dateTime', () => {
    const { container } = render(<FormattedDate value="2027-06-12T23:30:00Z" format="datetime" timeZone="Europe/Lisbon" />)
    const time = container.querySelector('time')
    expect(time?.textContent).toMatch(/Jun 13, 2027.*12:30/)
    expect(time?.dateTime).toBe('2027-06-12T23:30:00.000Z')
  })

  it('keeps a day alone on its day in every time zone', () => {
    const { container } = render(<FormattedDate value="2027-01-05" timeZone="America/Los_Angeles" />)
    expect(container.textContent).toBe('Jan 5, 2027')
    expect(container.querySelector('time')?.dateTime).toBe('2027-01-05')
  })

  it('shows the fallback without a valid date', () => {
    expect(render(<FormattedDate value="soon" />).container.textContent).toBe('—')
    expect(render(<FormattedDate value={null} fallback="Never" />).container.textContent).toBe('Never')
  })

  it('shows the date itself when it is far away', () => {
    const { container } = render(<FormattedDate value={Date.now() - 5 * 60_000 - 500} format="relative" />)
    expect(container.textContent).toBe('5 minutes ago')
    expect(render(<FormattedDate value="2020-03-01T12:00:00Z" format="relative" timeZone="UTC" />).container.textContent).toBe(
      'Mar 1, 2020',
    )
  })
})
