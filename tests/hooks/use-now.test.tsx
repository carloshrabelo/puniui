import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useNow } from '../../src/hooks/use-now'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useNow', () => {
  it('settles after mounting, even when every reading of the clock is different', () => {
    let time = 1_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => (time += 5))
    let renders = 0
    function Example() {
      useNow()
      // Stops a loop here, instead of hanging the tests.
      if (++renders > 20) throw new Error('renders without end')
      return null
    }
    render(<Example />)
    expect(renders).toBeLessThan(5)
  })

  it('ticks on the boundary of the unit', () => {
    vi.useFakeTimers({ now: 90_000 })
    function Example() {
      return <>{useNow(7_000)}</>
    }
    const { container } = render(<Example />)
    expect(container.textContent).toBe('90000')
    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(container.textContent).toBe('91000')
  })
})
