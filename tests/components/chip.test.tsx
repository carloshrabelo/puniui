import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Chip, ToggleChip } from '../../src/components/ui/chip'
import { ChipInput } from '../../src/components/ui/chip-input'

describe('Chip', () => {
  it('a closable chip has a remove button named after it', async () => {
    const onClose = vi.fn()
    render(<Chip onClose={onClose}>Salsa</Chip>)
    await userEvent.click(screen.getByRole('button', { name: 'Remove Salsa' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closeLabel replaces the remove button name', () => {
    render(
      <Chip onClose={() => {}} closeLabel="Remover Salsa">
        Salsa
      </Chip>,
    )
    expect(screen.getByRole('button', { name: 'Remover Salsa' })).toBeTruthy()
  })

  it('without onClose it is plain text', () => {
    render(<Chip>Salsa</Chip>)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('Salsa')).toBeTruthy()
  })

  it('a toggle chip is a pressed button', async () => {
    function Toggle() {
      const [pressed, setPressed] = useState(false)
      return (
        <ToggleChip pressed={pressed} onClick={() => setPressed(!pressed)}>
          Beginners
        </ToggleChip>
      )
    }
    render(<Toggle />)
    const chip = screen.getByRole('button', { name: 'Beginners' })
    expect(chip.getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(chip)
    expect(chip.getAttribute('aria-pressed')).toBe('true')
  })
})

function Editable(props: { max?: number; validate?: (chip: string) => boolean; allowDuplicates?: boolean; initial?: string[] }) {
  const { initial = [], ...rest } = props
  const [value, setValue] = useState<string[]>(initial)
  return <ChipInput label="Tags" value={value} onChange={setValue} {...rest} />
}

const chips = () => screen.queryAllByRole('button', { name: /^Remove / }).map((button) => button.getAttribute('aria-label')!.slice(7))

describe('ChipInput', () => {
  it('Enter and the comma turn the text into chips', async () => {
    render(<Editable />)
    const input = screen.getByRole('textbox', { name: 'Tags' })
    await userEvent.type(input, 'salsa{Enter}bachata,')
    expect(chips()).toEqual(['salsa', 'bachata'])
    expect((input as HTMLInputElement).value).toBe('')
  })

  it('ignores empty text and duplicates', async () => {
    render(<Editable initial={['salsa']} />)
    const input = screen.getByRole('textbox', { name: 'Tags' })
    await userEvent.type(input, '{Enter}salsa{Enter}')
    expect(chips()).toEqual(['salsa'])
  })

  it('Backspace in an empty field removes the last chip', async () => {
    render(<Editable initial={['salsa', 'bachata']} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), '{Backspace}')
    expect(chips()).toEqual(['salsa'])
  })

  it('the ✕ removes its chip', async () => {
    render(<Editable initial={['salsa', 'bachata']} />)
    await userEvent.click(screen.getByRole('button', { name: 'Remove salsa' }))
    expect(chips()).toEqual(['bachata'])
  })

  it('validate rejects chips', async () => {
    render(<Editable validate={(chip) => chip.length > 2} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'ab{Enter}abc{Enter}')
    expect(chips()).toEqual(['abc'])
  })

  it('stops adding at max', async () => {
    render(<Editable max={2} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'a1{Enter}a2{Enter}a3{Enter}')
    expect(chips()).toEqual(['a1', 'a2'])
  })
})
