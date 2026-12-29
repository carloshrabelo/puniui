import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from '../../src/components/ui/dialog'
import { Tour } from '../../src/components/ui/tour'

const find = (id: string) => () => document.getElementById(id)

describe('Tour', () => {
  it('renders at the end of the body for a target on the page', () => {
    render(
      <>
        <p id="target">Search</p>
        <Tour open onClose={() => {}} steps={[{ target: find('target'), title: 'Search' }]} />
      </>,
    )
    expect(screen.getByRole('dialog', { name: 'Search' }).closest('dialog')).toBeNull()
  })

  it('renders inside the dialog its target is in, and takes the Esc', () => {
    const closeDialog = vi.fn()
    const closeTour = vi.fn()
    render(
      <>
        <Dialog open title="Edit" onClose={closeDialog}>
          <p id="target">Name</p>
        </Dialog>
        <Tour open onClose={closeTour} steps={[{ target: find('target'), title: 'Your name' }]} />
      </>,
    )
    expect(screen.getByRole('dialog', { name: 'Your name' }).closest('dialog')).not.toBeNull()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    act(() => {
      document.body.dispatchEvent(event)
    })
    expect(closeTour).toHaveBeenCalledWith('escapeKeyDown')
    // A canceled keydown is what keeps the browser from closing the <dialog> too.
    expect(event.defaultPrevented).toBe(true)
    expect(closeDialog).not.toHaveBeenCalled()
  })
})
