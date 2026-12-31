import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TextField } from '../../src/components/ui/text-field'

describe('TextField', () => {
  it('is a text box named by its label', () => {
    render(<TextField label="Event name" />)
    expect(screen.getByRole('textbox', { name: 'Event name' })).toBeTruthy()
  })

  it('links the helper text and marks an error', () => {
    render(<TextField label="Email" helperText="Use the address on your ticket" error />)
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    const ids = input.getAttribute('aria-describedby')!.split(' ')
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(' ')).toContain('Use the address on your ticket')
  })

  it('marks required fields', () => {
    render(<TextField label="Name" required />)
    expect((screen.getByRole('textbox', { name: /Name/ }) as HTMLInputElement).required).toBe(true)
  })

  it('types into an uncontrolled field and calls onChange', async () => {
    const onChange = vi.fn()
    render(<TextField label="Venue" onChange={onChange} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Venue' }), 'Lux')
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('Lux')
    expect(onChange).toHaveBeenCalledTimes(3)
  })

  it('renders a textarea when multiline', () => {
    render(<TextField label="Notes" multiline rows={3} />)
    expect(screen.getByRole('textbox', { name: 'Notes' }).tagName).toBe('TEXTAREA')
  })

  it('password fields get a pressed toggle that reveals the text', async () => {
    render(<TextField label="Password" type="password" defaultValue="secret" />)
    const input = screen.getByLabelText('Password', { selector: 'input' }) as HTMLInputElement
    expect(input.type).toBe('password')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(toggle)
    expect(input.type).toBe('text')
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
  })

  it('a search field calls onSearch on Enter and from its button', async () => {
    const onSearch = vi.fn()
    render(<TextField label="Find events" onSearch={onSearch} />)
    const input = screen.getByRole('searchbox', { name: 'Find events' })
    await userEvent.type(input, 'salsa{Enter}')
    expect(onSearch).toHaveBeenLastCalledWith('salsa')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(onSearch).toHaveBeenCalledTimes(2)
  })

  it('formats typed text with a mask and reports the raw value', async () => {
    const onValueChange = vi.fn()
    function Masked() {
      const [value, setValue] = useState('')
      return (
        <TextField
          label="Phone"
          mask="(99) 99999-9999"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onValueChange={onValueChange}
        />
      )
    }
    render(<Masked />)
    const input = screen.getByRole('textbox', { name: 'Phone' }) as HTMLInputElement
    await userEvent.type(input, '11987654321')
    expect(input.value).toBe('(11) 98765-4321')
    expect(onValueChange).toHaveBeenLastCalledWith('11987654321', '(11) 98765-4321')
  })

  it('a mask ignores characters it does not accept', async () => {
    render(<TextField label="Code" mask="999" />)
    const input = screen.getByRole('textbox', { name: 'Code' }) as HTMLInputElement
    await userEvent.type(input, '1a2b3c4')
    expect(input.value).toBe('123')
  })

  it('a controlled value is shown formatted by the mask', () => {
    render(<TextField label="Phone" mask="(99) 9999-9999" value="1123456789" onChange={() => {}} />)
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('(11) 2345-6789')
  })

  it('floating labels keep the label as the name', () => {
    render(<TextField label="City" floatingLabel />)
    const input = screen.getByRole('textbox', { name: 'City' })
    fireEvent.focus(input)
    expect(input).toBeTruthy()
  })
})

describe('TextField showCount', () => {
  const description = (input: HTMLElement) =>
    input
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' ')

  it('counts what is typed, and describes the field with it', async () => {
    render(<TextField label="Title" showCount maxLength={5} defaultValue="ab" helperText="Short" />)
    expect(screen.getByText('2/5')).toBeTruthy()
    const input = screen.getByRole('textbox', { name: 'Title' })
    await userEvent.type(input, 'cdefg')
    expect(screen.getByText('5/5')).toBeTruthy()
    expect(description(input)).toBe('Short 5 of 5 characters')
  })

  it('follows a controlled value, a mask and a form reset', async () => {
    render(<TextField label="Code" value="abc" onChange={() => {}} showCount />)
    expect(screen.getByText('3')).toBeTruthy()
    const { container } = render(
      <form>
        <TextField label="Phone" mask="99-99" showCount maxLength={9} />
      </form>,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Phone' }), '1234')
    expect(screen.getByText('5/9')).toBeTruthy()
    container.querySelector('form')!.reset()
    expect(await screen.findByText('0/9')).toBeTruthy()
  })

  it('starts at minRows and cannot be resized by hand when it grows with its text', () => {
    render(<TextField multiline minRows={4} maxRows={6} label="Description" />)
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Description' })
    expect(textarea.rows).toBe(4)
    expect(textarea.className).toContain('resize-none')
  })

  it('can be resized by hand without minRows and maxRows', () => {
    render(<TextField multiline rows={4} label="Description" />)
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Description' })
    expect(textarea.rows).toBe(4)
    expect(textarea.className).toContain('resize-y')
  })
})
