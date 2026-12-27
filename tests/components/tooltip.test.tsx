import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Tooltip } from '../../src/components/ui/tooltip'

const rect = (box: Partial<DOMRect>) =>
  ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, ...box, toJSON() {} }) as DOMRect

describe('Tooltip', () => {
  it('shows the label as a decorative bubble beside the control', () => {
    render(
      <Tooltip label="Add to calendar">
        <button type="button" aria-label="Add to calendar" />
      </Tooltip>,
    )
    const bubble = screen.getByText('Add to calendar')
    expect(bubble.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeTruthy()
  })

  it('flips below when there is no room above', () => {
    const spy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(rect({ top: 2, bottom: 20, left: 100, right: 160 }))
    render(
      <Tooltip label="Share">
        <button type="button">Share</button>
      </Tooltip>,
    )
    fireEvent.pointerEnter(screen.getByRole('button').parentElement!)
    expect(screen.getAllByText('Share').find((node) => node.getAttribute('aria-hidden'))?.dataset.side).toBe('bottom')
    spy.mockRestore()
  })

  it('slides back inside the screen near the left edge', () => {
    const spy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(rect({ top: 200, bottom: 220, left: -30, right: 40 }))
    render(
      <Tooltip label="Back">
        <button type="button">Back</button>
      </Tooltip>,
    )
    const bubble = screen.getAllByText('Back').find((node) => node.getAttribute('aria-hidden'))!
    expect(bubble.style.translate).toMatch(/^38px/)
    spy.mockRestore()
  })
})
