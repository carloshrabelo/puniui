import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button, IconButton } from '../../src/components/ui/button'

describe('Button', () => {
  it('is a button named by its text that calls onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Join the class</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Join the class' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('defaults to type="button" so it does not submit forms by accident', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button').getAttribute('type')).toBe('button')
  })

  it('does not call onClick when disabled', () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('while loading is busy, disabled and keeps its name', () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Submit
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Submit' })
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect((button as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a link with href', () => {
    render(<Button href="/events">See events</Button>)
    const link = screen.getByRole('link', { name: 'See events' })
    expect(link.getAttribute('href')).toBe('/events')
  })

  it('a disabled link is not followable', () => {
    render(
      <Button href="/events" disabled>
        See events
      </Button>,
    )
    const link = screen.getByText('See events').closest('a')!
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.hasAttribute('href')).toBe(false)
  })
})

describe('IconButton', () => {
  it('is named by its label', () => {
    render(<IconButton label="Close" icon={<svg />} />)
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
  })
})
