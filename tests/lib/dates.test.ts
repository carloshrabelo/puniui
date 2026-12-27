import { describe, expect, it } from 'vitest'
import { addMonths, shiftMonth } from '../../src/lib/dates'

describe('addMonths', () => {
  it('keeps the day of the month', () => {
    expect(addMonths('2026-12-16', -1)).toBe('2026-11-16')
    expect(addMonths('2026-12-16', 1)).toBe('2027-01-16')
    expect(addMonths('2026-12-16', 12)).toBe('2027-12-16')
  })

  it('clamps to the last day of a shorter month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28')
  })
})

describe('shiftMonth', () => {
  it('goes to the first day of the other month', () => {
    expect(shiftMonth('2026-12-16', -1)).toBe('2026-11-01')
  })
})
