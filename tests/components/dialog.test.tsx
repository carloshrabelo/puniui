import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../../src/components/ui/button'
import { Dialog } from '../../src/components/ui/dialog'
import { Modal } from '../../src/components/ui/modal'

function WithOpener() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete event</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this event?"
        description="It disappears from the agenda."
        actions={<Button onClick={() => setOpen(false)}>Cancel</Button>}
      />
    </>
  )
}

const dialog = () => document.querySelector('dialog')!

describe('Dialog', () => {
  it('renders nothing while closed', () => {
    render(<Dialog open={false} onClose={() => {}} title="Delete this event?" />)
    expect(document.querySelector('dialog')).toBeNull()
  })

  it('opens as a modal dialog named by its title and described by its description', () => {
    render(<Dialog open onClose={() => {}} title="Delete this event?" description="It disappears from the agenda." />)
    expect(dialog().open).toBe(true)
    const name = document.getElementById(dialog().getAttribute('aria-labelledby')!)?.textContent
    const description = document.getElementById(dialog().getAttribute('aria-describedby')!)?.textContent
    expect(name).toBe('Delete this event?')
    expect(description).toBe('It disappears from the agenda.')
  })

  it('Esc asks the owner to close, with the reason', () => {
    const onClose = vi.fn()
    render(<Dialog open onClose={onClose} title="Delete this event?" />)
    fireEvent(dialog(), new Event('cancel', { cancelable: true }))
    expect(onClose).toHaveBeenCalledWith('escapeKeyDown')
  })

  it('a click on the backdrop closes it, a click inside does not', () => {
    const onClose = vi.fn()
    render(<Dialog open onClose={onClose} title="Delete this event?" />)
    fireEvent.click(screen.getByText('Delete this event?'))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(dialog())
    expect(onClose).toHaveBeenCalledWith('backdropClick')
  })

  it('the close button is named and reports its own reason', async () => {
    const onClose = vi.fn()
    render(<Dialog open onClose={onClose} title="Delete this event?" showCloseButton closeLabel="Close" />)
    await userEvent.click(screen.getByRole('button', { name: 'Close', hidden: true }))
    expect(onClose).toHaveBeenCalledWith('closeButton')
  })

  it('alert dialogs use the alertdialog role', () => {
    render(<Dialog open onClose={() => {}} title="Discard changes?" alert />)
    expect(dialog().getAttribute('role')).toBe('alertdialog')
  })

  it('gives the focus back to the button that opened it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<WithOpener />)
    const opener = screen.getByRole('button', { name: 'Delete event' })
    await user.click(opener)
    expect(dialog().open).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Cancel', hidden: true }))
    await act(() => vi.advanceTimersByTimeAsync(500))
    expect(document.querySelector('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
    vi.useRealTimers()
  })
})

describe('Modal', () => {
  it('ignores backdrop clicks with disableBackdropClick', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} label="Photo" disableBackdropClick>
        <p>Content</p>
      </Modal>,
    )
    fireEvent.click(dialog())
    expect(onClose).not.toHaveBeenCalled()
  })

  it('only its own Esc closes it, not a nested dialog’s', () => {
    const outer = vi.fn()
    const inner = vi.fn()
    render(
      <Modal open onClose={outer} label="Outer">
        <Modal open onClose={inner} label="Inner">
          <p>Inner content</p>
        </Modal>
      </Modal>,
    )
    const [, innerDialog] = document.querySelectorAll('dialog')
    fireEvent(innerDialog, new Event('cancel', { cancelable: true, bubbles: true }))
    expect(inner).toHaveBeenCalledWith('escapeKeyDown')
    expect(outer).not.toHaveBeenCalled()
  })

  it('locks the page scroll while open', () => {
    const { rerender } = render(
      <Modal open label="Photo">
        <p>Content</p>
      </Modal>,
    )
    expect(document.documentElement.style.overflow || document.body.style.overflow).toBe('hidden')
    rerender(
      <Modal open={false} label="Photo">
        <p>Content</p>
      </Modal>,
    )
  })
})
