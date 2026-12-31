import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CopyButton } from '../../src/components/ui/copy-button'

describe('CopyButton', () => {
  it('copies the text, announces it and keeps its name', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    render(<CopyButton text="SALSA10" label="Copy code" onCopy={onCopy} />)
    await user.click(screen.getByRole('button', { name: 'Copy code' }))
    expect(await navigator.clipboard.readText()).toBe('SALSA10')
    expect(await screen.findByText('Copied')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeTruthy()
    expect(onCopy).toHaveBeenCalledWith(true)
  })

  it('announces when the browser refuses', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    const onCopy = vi.fn()
    render(<CopyButton text="SALSA10" onCopy={onCopy} />)
    await user.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByText('Could not copy')).toBeTruthy()
    expect(onCopy).toHaveBeenCalledWith(false)
  })
})
