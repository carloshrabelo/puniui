import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { notify, toast, Toaster } from '../../src/components/ui/toaster'

afterEach(() => {
  act(() => toast.dismiss())
  vi.useRealTimers()
})

describe('Toaster', () => {
  it('shows a toast and announces it politely', () => {
    render(<Toaster />)
    act(() => {
      toast('Link copied')
    })
    expect(screen.getAllByText('Link copied').length).toBeGreaterThan(0)
    expect(screen.getByRole('status').textContent).toBe('Link copied')
  })

  it('announces errors and warnings assertively', () => {
    render(<Toaster />)
    act(() => {
      toast.error('The event could not be saved')
    })
    expect(screen.getByRole('alert').textContent).toBe('The event could not be saved')
  })

  it('updates a toast in place when the id is reused', () => {
    render(<Toaster />)
    act(() => {
      const id = toast.loading('Publishing…')
      toast.success('Published', { id })
    })
    expect(screen.queryAllByText('Publishing…').filter((node) => !node.closest('[role=status]'))).toHaveLength(0)
    expect(screen.getAllByText('Published').length).toBeGreaterThan(0)
  })

  it('closes on its own after the duration', async () => {
    vi.useFakeTimers()
    render(<Toaster />)
    act(() => {
      toast('Saved', { duration: 1000 })
    })
    await act(() => vi.advanceTimersByTimeAsync(2000))
    expect(screen.queryAllByText('Saved').filter((node) => !node.closest('[role=status]'))).toHaveLength(0)
  })

  it('a notification has a title, a description and a close button', async () => {
    render(<Toaster closeLabel="Close" />)
    act(() => {
      notify({ title: 'New class', description: 'Salsa on Friday', duration: null })
    })
    expect(screen.getByText('New class')).toBeTruthy()
    expect(screen.getByText('Salsa on Friday')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('New class. Salsa on Friday')
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
    expect(screen.queryByText('Salsa on Friday')).toBeNull()
  })

  it('toast.promise shows loading, then the result', async () => {
    render(<Toaster />)
    let resolve!: (value: string) => void
    const work = new Promise<string>((done) => (resolve = done))
    act(() => {
      void toast.promise(work, { loading: 'Uploading…', success: (name) => `${name} uploaded`, error: 'Failed' })
    })
    expect(screen.getAllByText('Uploading…').length).toBeGreaterThan(0)
    await act(async () => {
      resolve('Poster')
      await work
    })
    expect(screen.getAllByText('Poster uploaded').length).toBeGreaterThan(0)
  })

  it('shows each toast once when there are two Toasters, also after the first one leaves', () => {
    const shown = () => screen.getAllByRole('listitem').filter((item) => item.textContent?.includes('Only once'))
    const first = render(<Toaster />)
    render(<Toaster />)
    act(() => {
      toast('Only once', { duration: null })
    })
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(shown()).toHaveLength(1)
    first.unmount()
    expect(shown()).toHaveLength(1)
  })
})
