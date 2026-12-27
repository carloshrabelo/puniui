import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from '../../src/components/ui/dialog'
import { Popover } from '../../src/components/ui/popover'

function Example({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={anchor} type="button" onClick={() => setOpen(true)}>
        Filters
      </button>
      <Popover
        open={open}
        anchorEl={anchor.current}
        label="Filters"
        onClose={() => {
          setOpen(false)
          onClose?.()
        }}
      >
        <button type="button">Apply</button>
      </Popover>
      <p>Outside</p>
    </>
  )
}

const frames = () => act(() => new Promise((resolve) => setTimeout(resolve, 100)))

describe('Popover', () => {
  it('opens a dialog named by its label and moves the focus into it', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await frames()
    const popover = screen.getByRole('dialog', { name: 'Filters' })
    expect(popover.contains(document.activeElement)).toBe(true)
  })

  it('Esc closes it', async () => {
    const onClose = vi.fn()
    render(<Example onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await frames()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
    // Closing plays a short exit animation before the panel leaves the page.
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filters' }))
  })

  it('a click outside closes it', async () => {
    const onClose = vi.fn()
    render(<Example onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await frames()
    await userEvent.click(screen.getByText('Outside'))
    expect(onClose).toHaveBeenCalled()
  })

  it('opens inside a dialog it is anchored in, so it shows above the modal', async () => {
    render(
      <Dialog open title="Edit" onClose={() => {}}>
        <Example />
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await frames()
    const popover = screen.getByRole('dialog', { name: 'Filters' })
    expect(popover.closest('dialog')).not.toBeNull()
  })

  it('takes the Esc, so a dialog it was opened from stays open', async () => {
    const closeDialog = vi.fn()
    const closePopover = vi.fn()
    render(
      <Dialog open title="Edit" onClose={closeDialog}>
        <Example onClose={closePopover} />
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await frames()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    act(() => {
      document.activeElement?.dispatchEvent(event)
    })
    expect(closePopover).toHaveBeenCalledOnce()
    // A canceled keydown is what keeps the browser from closing the <dialog> too.
    expect(event.defaultPrevented).toBe(true)
    expect(closeDialog).not.toHaveBeenCalled()
  })

  it('renders nothing while closed', () => {
    render(<Example />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
