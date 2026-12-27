import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Tabs } from '../../src/components/ui/tabs'

const tabs = [
  { value: 'agenda', label: 'Agenda', content: <p>Agenda panel</p> },
  { value: 'map', label: 'Map', content: <p>Map panel</p> },
  { value: 'saved', label: 'Saved', content: <p>Saved panel</p>, disabled: true },
  { value: 'about', label: 'About', content: <p>About panel</p> },
] as const
type Value = (typeof tabs)[number]['value']

function Controlled({ activation }: { activation?: 'automatic' | 'manual' }) {
  const [value, setValue] = useState<Value>('agenda')
  return <Tabs label="Sections" tabs={tabs} value={value} onChange={setValue} activation={activation} />
}

const selected = () => screen.getAllByRole('tab').find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent

describe('Tabs', () => {
  it('is a named tab list with the selected tab and its panel', () => {
    render(<Controlled />)
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeTruthy()
    expect(selected()).toBe('Agenda')
    expect(screen.getByRole('tabpanel').textContent).toContain('Agenda panel')
  })

  it('selects a tab on click', () => {
    render(<Controlled />)
    fireEvent.click(screen.getByRole('tab', { name: 'Map' }))
    expect(selected()).toBe('Map')
    expect(screen.getByRole('tabpanel').textContent).toContain('Map panel')
  })

  it('moves with the arrow keys, skipping disabled tabs, and wraps', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    screen.getByRole('tab', { name: 'Agenda' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(selected()).toBe('Map')
    await user.keyboard('{ArrowRight}')
    expect(selected()).toBe('About')
    await user.keyboard('{ArrowRight}')
    expect(selected()).toBe('Agenda')
    await user.keyboard('{ArrowLeft}')
    expect(selected()).toBe('About')
  })

  it('jumps with Home and End', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    screen.getByRole('tab', { name: 'Agenda' }).focus()
    await user.keyboard('{End}')
    expect(selected()).toBe('About')
    await user.keyboard('{Home}')
    expect(selected()).toBe('Agenda')
  })

  it('with manual activation, arrows move focus and Enter selects', async () => {
    const user = userEvent.setup()
    render(<Controlled activation="manual" />)
    screen.getByRole('tab', { name: 'Agenda' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(selected()).toBe('Agenda')
    expect(document.activeElement?.textContent).toBe('Map')
    await user.keyboard('{Enter}')
    expect(selected()).toBe('Map')
  })

  it('keeps only the selected tab in the tab order', () => {
    render(<Controlled />)
    const inOrder = screen.getAllByRole('tab').filter((tab) => tab.getAttribute('tabindex') !== '-1')
    expect(inOrder.map((tab) => tab.textContent)).toEqual(['Agenda'])
  })
})
