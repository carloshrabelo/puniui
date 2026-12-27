import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Menu } from '../../src/components/ui/menu'

const setup = () => {
  const share = vi.fn()
  const copy = vi.fn()
  const remove = vi.fn()
  render(
    <Menu
      label="Event actions"
      items={[
        { label: 'Share', onSelect: share },
        { label: 'Copy link', onSelect: copy },
        { label: 'Archive', disabled: true },
        { label: 'Delete', onSelect: remove },
      ]}
    />,
  )
  return { share, copy, remove, trigger: screen.getByRole('button', { name: 'Event actions' }) }
}

const focused = () => document.activeElement?.textContent

describe('Menu', () => {
  it('a button opens a menu of items', async () => {
    const { trigger } = setup()
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    await userEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('menu')).toBeTruthy()
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Share', 'Copy link', 'Archive', 'Delete'])
  })

  it('focuses the first item, and the arrows move skipping disabled items', async () => {
    const { trigger } = setup()
    await userEvent.click(trigger)
    expect(focused()).toBe('Share')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Copy link')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Delete')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('Share')
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toBe('Delete')
  })

  it('Home and End jump to the ends', async () => {
    const { trigger } = setup()
    await userEvent.click(trigger)
    await userEvent.keyboard('{End}')
    expect(focused()).toBe('Delete')
    await userEvent.keyboard('{Home}')
    expect(focused()).toBe('Share')
  })

  it('Enter runs the item and closes the menu', async () => {
    const { trigger, copy } = setup()
    await userEvent.click(trigger)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(copy).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('Esc closes and returns the focus to the button', async () => {
    const { trigger } = setup()
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('a click outside closes it', async () => {
    const { trigger } = setup()
    await userEvent.click(trigger)
    await userEvent.click(document.body)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('ArrowDown on the button opens the menu', async () => {
    const { trigger } = setup()
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menu')).toBeTruthy()
  })
})
