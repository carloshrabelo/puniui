import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { BottomSheet } from '../../src/components/ui/bottom-sheet'
import { Button } from '../../src/components/ui/button'
import { DatePicker } from '../../src/components/ui/date'

const dialog = () => document.querySelector('dialog')

function Filters({ elsewhere = false }: { elsewhere?: boolean }) {
  const [open, setOpen] = useState(false)
  const other = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open filters</Button>
      <Button ref={other}>Results</Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        id="filters"
        label="Filters"
        finalFocus={elsewhere ? other : undefined}
        footer={<Button onClick={() => setOpen(false)}>Show events</Button>}
      >
        Styles
      </BottomSheet>
    </>
  )
}

describe('BottomSheet', () => {
  it('opens with `open` as a modal named by its label', async () => {
    render(<Filters />)
    expect(dialog()).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }))
    expect(dialog()!.open).toBe(true)
    expect(dialog()!.getAttribute('aria-label')).toBe('Filters')
    expect(dialog()!.id).toBe('filters')
  })

  it('stays while it slides out, then gives the focus back to the opener', async () => {
    render(<Filters />)
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }))
    await userEvent.click(screen.getByRole('button', { name: 'Show events' }))
    expect(dialog()).not.toBeNull()
    await waitFor(() => expect(dialog()).toBeNull())
    expect(document.activeElement?.textContent).toBe('Open filters')
  })

  it('leaves the focus on `finalFocus`', async () => {
    render(<Filters elsewhere />)
    await userEvent.click(screen.getByRole('button', { name: 'Open filters' }))
    fireEvent(dialog()!, new Event('cancel', { cancelable: true }))
    await waitFor(() => expect(dialog()).toBeNull())
    expect(document.activeElement?.textContent).toBe('Results')
  })

  it('tells why it closes, and a click on the backdrop can be turned off', () => {
    const onClose = vi.fn()
    const { rerender } = render(<BottomSheet open onClose={onClose} label="Filters" />)
    fireEvent.click(dialog()!)
    expect(onClose).toHaveBeenLastCalledWith('backdropClick')
    rerender(<BottomSheet open onClose={onClose} label="Filters" disableBackdropClick />)
    fireEvent.click(dialog()!)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('asks to close when the browser closes the dialog by itself, and opens again if it is kept', async () => {
    const onClose = vi.fn()
    render(<BottomSheet open onClose={onClose} label="Filters" />)
    act(() => dialog()!.close())
    expect(onClose).toHaveBeenCalledExactlyOnceWith('escapeKeyDown')
    await waitFor(() => expect(dialog()!.open).toBe(true))
  })
})

describe('DatePicker on a phone', () => {
  it('returns the focus to the button after a day is picked in the sheet', async () => {
    // Narrower than the breakpoint of the popover.
    const media = vi
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
      )
    const onChange = vi.fn()
    render(<DatePicker trigger="button" label="Date" defaultValue="2027-01-05" today="2027-01-05" onChange={onChange} />)
    const button = screen.getByRole('button', { name: /Date/ })
    await userEvent.click(button)
    expect(dialog()!.open).toBe(true)
    await userEvent.click(document.querySelector('[data-day="2027-01-12"]')!)
    expect(onChange).toHaveBeenCalledWith('2027-01-12', ['2027-01-12'])
    await waitFor(() => expect(dialog()).toBeNull())
    expect(document.activeElement).toBe(button)
    media.mockRestore()
  })
})
