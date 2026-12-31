import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Diff } from '../../src/components/ui/diff'
import { Kbd } from '../../src/components/ui/kbd'
import { Status } from '../../src/components/ui/status'
import { Swap } from '../../src/components/ui/swap'

describe('Diff', () => {
  const slider = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Compare' })

  it('is a named slider that starts in the middle and keeps its own value', () => {
    const onChange = vi.fn()
    render(<Diff label="Compare" before="old" after="new" onChange={onChange} />)
    expect(slider().value).toBe('50')
    fireEvent.change(slider(), { target: { value: '70' } })
    expect(onChange).toHaveBeenCalledWith(70)
    expect(slider().getAttribute('aria-valuetext')).toBe('70%')
  })

  it('controlled, it only moves with its value', () => {
    render(<Diff label="Compare" before="old" after="new" value={20} />)
    fireEvent.change(slider(), { target: { value: '70' } })
    expect(slider().value).toBe('20')
  })
})

describe('Swap', () => {
  it('shows one side and makes the other inert', () => {
    const { rerender } = render(<Swap active={false} on="Pause" off="Play" />)
    expect(screen.getByText('Pause').hasAttribute('inert')).toBe(true)
    expect(screen.getByText('Play').hasAttribute('inert')).toBe(false)
    rerender(<Swap active on="Pause" off="Play" />)
    expect(screen.getByText('Pause').hasAttribute('inert')).toBe(false)
    expect(screen.getByText('Play').hasAttribute('inert')).toBe(true)
  })
})

describe('Status', () => {
  it('is an image with a label, and decoration without it', () => {
    const { container } = render(<Status label="Online" />)
    expect(screen.getByRole('img', { name: 'Online' })).toBeTruthy()
    render(<Status />, { container })
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('Kbd', () => {
  it('is a kbd element', () => {
    render(<Kbd>Esc</Kbd>)
    expect(screen.getByText('Esc').tagName).toBe('KBD')
  })
})
