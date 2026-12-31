import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ButtonGroup } from '../../src/components/ui/button-group'
import { Button, IconButton } from '../../src/components/ui/button'
import { Tooltip } from '../../src/components/ui/tooltip'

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

  describe('tooltip', () => {
    // jsdom has no Popover API.
    beforeEach(() => {
      vi.useFakeTimers()
      Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} })
    })
    afterEach(() => {
      vi.useRealTimers()
      for (const name of ['showPopover', 'hidePopover']) Reflect.deleteProperty(HTMLElement.prototype, name)
    })
    const bubble = () => document.querySelector('[data-tooltip]')
    const hover = (button: HTMLElement) => {
      fireEvent.pointerEnter(button)
      act(() => void vi.advanceTimersByTime(200))
    }

    it('shows the label on hover, keeps the name, and hides on leave', () => {
      const onPointerEnter = vi.fn()
      render(<IconButton label="Close" icon={<svg />} onPointerEnter={onPointerEnter} />)
      expect(bubble()).toBeNull()
      hover(screen.getByRole('button'))
      expect(bubble()?.textContent).toBe('Close')
      expect(onPointerEnter).toHaveBeenCalledOnce()
      expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy()
      fireEvent.pointerLeave(screen.getByRole('button'))
      expect(bubble()).toBeNull()
    })

    it.each(['press', 'Escape'])('hides on %s', (how) => {
      render(<IconButton label="Close" icon={<svg />} />)
      const button = screen.getByRole('button')
      hover(button)
      if (how === 'press') fireEvent.pointerDown(button)
      else fireEvent.keyDown(button, { key: how })
      expect(bubble()).toBeNull()
    })

    it('does not stay open when the button becomes disabled', () => {
      const { rerender } = render(<IconButton label="Next" icon={<svg />} />)
      hover(screen.getByRole('button'))
      rerender(<IconButton label="Next" icon={<svg />} disabled />)
      expect(bubble()).toBeNull()
    })

    it('leaves it to a Tooltip around it', () => {
      render(
        <Tooltip label="Share">
          <IconButton label="Share" icon={<svg />} />
        </Tooltip>,
      )
      hover(screen.getByRole('button'))
      expect(bubble()).toBeNull()
    })
  })

  it('requires a label', () => {
    // @ts-expect-error -- an icon alone has no accessible name
    render(<IconButton icon={<svg />} />)
  })

  it('renders a link with href', () => {
    render(<IconButton label="Settings" icon={<svg />} href="/settings" />)
    expect(screen.getByRole('link', { name: 'Settings' }).getAttribute('href')).toBe('/settings')
  })

  it('while loading is busy, disabled and keeps its name', () => {
    render(<IconButton label="Save" icon={<svg />} loading />)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })

  it('takes the defaults of its ButtonGroup', () => {
    render(
      <ButtonGroup label="View" size="small" disabled>
        <IconButton label="List" icon={<svg />} />
      </ButtonGroup>,
    )
    const button = screen.getByRole('button', { name: 'List' })
    expect(button.className).toContain('size-9')
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })
})
