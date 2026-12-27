import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Slider } from '../../src/components/ui/slider'

describe('Slider', () => {
  it('is a native range input named by its label, with the formatted value as text', () => {
    render(<Slider label="Price" value={20} onChange={() => {}} min={0} max={50} formatValue={(v) => `€${v}`} />)
    const slider = screen.getByRole('slider', { name: 'Price' }) as HTMLInputElement
    expect(slider.type).toBe('range')
    expect(slider.min).toBe('0')
    expect(slider.max).toBe('50')
    expect(slider.getAttribute('aria-valuetext')).toBe('€20')
  })

  it('calls onChange with a number', () => {
    const onChange = vi.fn()
    render(<Slider label="Price" value={20} onChange={onChange} />)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '35' } })
    expect(onChange).toHaveBeenCalledWith(35)
  })

  it('a range has two named thumbs that cannot cross', () => {
    function Range() {
      const [value, setValue] = useState<[number, number]>([20, 40])
      return <Slider label="Price" value={value} onChange={setValue} min={0} max={100} />
    }
    render(<Range />)
    const low = screen.getByRole('slider', { name: 'Price, minimum' }) as HTMLInputElement
    const high = screen.getByRole('slider', { name: 'Price, maximum' }) as HTMLInputElement
    fireEvent.change(low, { target: { value: '60' } })
    expect(low.value).toBe('40')
    fireEvent.change(high, { target: { value: '10' } })
    expect(high.value).toBe('40')
    fireEvent.change(low, { target: { value: '5' } })
    expect(low.value).toBe('5')
  })

  it('names the thumbs with thumbLabels', () => {
    render(<Slider label="Hours" value={[9, 17]} onChange={() => {}} thumbLabels={['opens', 'closes']} />)
    expect(screen.getByRole('slider', { name: 'Hours, opens' })).toBeTruthy()
    expect(screen.getByRole('slider', { name: 'Hours, closes' })).toBeTruthy()
  })

  it('disables the inputs', () => {
    render(<Slider label="Price" value={20} onChange={() => {}} disabled />)
    expect((screen.getByRole('slider') as HTMLInputElement).disabled).toBe(true)
  })
})
