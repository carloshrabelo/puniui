import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Accordion, AccordionGroup } from '../../src/components/ui/accordion'

const details = (summary: string) => screen.getByText(summary).closest('details')!

describe('Accordion', () => {
  it('starts closed, or open with defaultExpanded', () => {
    render(
      <>
        <Accordion summary="Dress code">Comfortable shoes.</Accordion>
        <Accordion summary="Parking" defaultExpanded>
          Free after 8pm.
        </Accordion>
      </>,
    )
    expect(details('Dress code').open).toBe(false)
    expect(details('Parking').open).toBe(true)
  })

  it('reports toggles through onChange', () => {
    const onChange = vi.fn()
    render(
      <Accordion summary="Dress code" onChange={onChange}>
        Comfortable shoes.
      </Accordion>,
    )
    const element = details('Dress code')
    element.open = true
    fireEvent(element, new Event('toggle'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('follows the controlled expanded prop', () => {
    const { rerender } = render(
      <Accordion summary="Dress code" expanded={false}>
        Comfortable shoes.
      </Accordion>,
    )
    expect(details('Dress code').open).toBe(false)
    rerender(
      <Accordion summary="Dress code" expanded>
        Comfortable shoes.
      </Accordion>,
    )
    expect(details('Dress code').open).toBe(true)
  })

  it('in an exclusive group, items share a name so one opens at a time', () => {
    render(
      <AccordionGroup exclusive>
        <Accordion summary="One">1</Accordion>
        <Accordion summary="Two">2</Accordion>
      </AccordionGroup>,
    )
    const name = details('One').getAttribute('name')
    expect(name).toBeTruthy()
    expect(details('Two').getAttribute('name')).toBe(name)
  })
})
