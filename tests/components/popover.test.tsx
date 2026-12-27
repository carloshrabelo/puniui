import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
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

  it('renders nothing while closed', () => {
    render(<Example />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
