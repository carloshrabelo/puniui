import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Ellipsis } from '../../src/components/ui/ellipsis'
import { countThatFits, OverflowList } from '../../src/components/ui/overflow-list'

afterEach(() => vi.restoreAllMocks())

describe('Ellipsis', () => {
  it('is a tab stop only while the text is cut', () => {
    const { unmount } = render(<Ellipsis>Salsa night</Ellipsis>)
    expect(document.querySelector('[tabindex]')).toBeNull()
    unmount()
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(300)
    render(<Ellipsis>Salsa night</Ellipsis>)
    expect(document.querySelector('[tabindex="0"]')?.textContent).toBe('Salsa night')
  })

  it('keeps the end and copies the whole text when cut in the middle', async () => {
    const user = userEvent.setup()
    render(
      <Ellipsis position="middle" tail={4} copyable copyLabel="Copy id">
        pay_8f3a4d60
      </Ellipsis>,
    )
    expect(screen.getByText('4d60')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Copy id' }))
    expect(await navigator.clipboard.readText()).toBe('pay_8f3a4d60')
  })
})

describe('OverflowList', () => {
  it('leaves room for the counter only when something does not fit', () => {
    expect(countThatFits([50, 50, 50], 30, 10, 170)).toBe(3)
    expect(countThatFits([50, 50, 50], 30, 10, 169)).toBe(2)
    expect(countThatFits([50, 50, 50], 30, 10, 149)).toBe(1)
    expect(countThatFits([50, 50, 50], 30, 10, 20)).toBe(0)
    expect(countThatFits([], 30, 10, 20)).toBe(0)
  })

  it('opens the items that do not fit', async () => {
    const user = userEvent.setup()
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 50,
      height: 20,
      top: 0,
      left: 0,
      bottom: 20,
      right: 50,
    } as DOMRect)
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(120)
    render(
      <OverflowList label="Rhythms">
        {['Salsa', 'Bachata', 'Kizomba'].map((name) => (
          <span key={name}>{name}</span>
        ))}
      </OverflowList>,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Show 2 more' }))
    await act(async () => {})
    expect((await screen.findByRole('dialog', { name: 'Show 2 more' })).textContent).toBe('BachataKizomba')
  })
})
