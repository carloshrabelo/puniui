import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommandPalette } from '../../src/components/ui/command-palette'

function setup() {
  const onSelect = vi.fn()
  const onClose = vi.fn()
  const command = (label: string, more = {}) => ({ id: label, label, onSelect: () => onSelect(label), ...more })
  render(
    <CommandPalette
      open
      onClose={onClose}
      commands={[
        command('Sign out', { group: 'Actions', disabled: true }),
        command('New event', { group: 'Actions' }),
        command('Agenda', { group: 'Go to', keywords: 'calendar' }),
      ]}
    />,
  )
  const input = screen.getByRole('combobox', { name: 'Search' })
  const active = () => document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent
  return { onSelect, onClose, input, active }
}

describe('CommandPalette', () => {
  it('skips disabled commands, wraps around and runs with Enter', async () => {
    const { onSelect, onClose, input, active } = setup()
    expect(active()).toBe('New event')
    await userEvent.type(input, '{ArrowDown}')
    expect(active()).toBe('Agenda')
    await userEvent.type(input, '{ArrowDown}')
    expect(active()).toBe('New event')
    await userEvent.type(input, '{ArrowUp}{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Agenda')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('finds by keyword, and says when nothing matches', async () => {
    const { onSelect, input } = setup()
    await userEvent.type(input, 'calendar')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('group', { name: 'Go to' })).toBeTruthy()
    await userEvent.type(input, 'zzz')
    expect(screen.getByRole('status').textContent).toBe('No results')
    await userEvent.type(input, '{Enter}')
    expect(onSelect).not.toHaveBeenCalled()
  })
})
