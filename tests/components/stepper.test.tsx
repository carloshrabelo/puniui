import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Stepper } from '../../src/components/ui/stepper'

const steps = [{ label: 'Event' }, { label: 'Venue and time' }, { label: 'Tickets', optional: true }, { label: 'Publish' }]

describe('Stepper', () => {
  it('is a named ordered list with the active step marked', () => {
    render(<Stepper steps={steps} activeStep={1} label="Create an event" />)
    const list = screen.getByRole('list', { name: 'Create an event' })
    expect(list.tagName).toBe('OL')
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(list.querySelector('[aria-current="step"]')?.textContent).toContain('Venue and time')
  })

  it('tells screen readers which steps are completed', () => {
    render(<Stepper steps={steps} activeStep={2} completedText="(done)" />)
    const items = screen.getAllByRole('listitem')
    expect(items[0].textContent).toContain('(done)')
    expect(items[1].textContent).toContain('(done)')
    expect(items[2].textContent).not.toContain('(done)')
  })

  it('marks optional steps', () => {
    render(<Stepper steps={steps} activeStep={0} />)
    expect(screen.getAllByRole('listitem')[2].textContent).toContain('Optional')
  })

  it('with onStepClick, steps are buttons that report their index', async () => {
    const onStepClick = vi.fn()
    render(<Stepper steps={steps} activeStep={2} onStepClick={onStepClick} />)
    await userEvent.click(screen.getByRole('button', { name: /Event/ }))
    expect(onStepClick).toHaveBeenCalledWith(0)
  })
})
