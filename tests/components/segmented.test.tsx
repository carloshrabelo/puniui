import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Segmented } from '../../src/components/ui/segmented'

const options = ['Day', 'Week', 'Month'].map((label) => ({ value: label, label }))

function Controlled({ start = 'Week' }: { start?: string }) {
  const [value, setValue] = useState(start)
  return <Segmented label="View" options={options} value={value} onChange={setValue} />
}

const checked = () => screen.getByRole('radio', { checked: true })

describe('Segmented', () => {
  it('is one Tab stop, on the selected option', async () => {
    render(<Controlled />)
    await userEvent.tab()
    expect(document.activeElement).toBe(checked())
    await userEvent.tab()
    expect(document.activeElement).toBe(document.body)
  })

  it('without a selected option, Tab goes to the first', async () => {
    render(<Controlled start="" />)
    await userEvent.tab()
    expect(document.activeElement?.textContent).toBe('Day')
  })

  it('selects with the arrows (wrapping), Home and End, and the focus follows', async () => {
    render(<Controlled />)
    await userEvent.tab()
    for (const [key, expected] of [
      ['ArrowRight', 'Month'],
      ['ArrowDown', 'Day'],
      ['ArrowLeft', 'Month'],
      ['ArrowUp', 'Week'],
      ['Home', 'Day'],
      ['End', 'Month'],
    ]) {
      await userEvent.keyboard(`{${key}}`)
      expect(checked().textContent).toBe(expected)
      expect(document.activeElement).toBe(checked())
    }
  })
})
