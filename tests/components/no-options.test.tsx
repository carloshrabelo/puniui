import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Cascader } from '../../src/components/ui/cascader'
import { PhoneField } from '../../src/components/ui/phone-field'
import { TreeSelect } from '../../src/components/ui/tree-select'

const statuses = () => screen.getAllByRole('status').map((status) => status.textContent)

describe('a search that finds nothing is announced', () => {
  it('in Cascader', async () => {
    render(<Cascader label="Place" searchable options={[{ value: 'pt', label: 'Portugal' }]} value={[]} onChange={() => {}} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Place' }))
    expect(statuses()).toEqual([''])
    await userEvent.keyboard('zzz')
    expect(statuses()).toEqual(['No options'])
  })

  it('in TreeSelect', async () => {
    render(<TreeSelect label="Place" searchable nodes={[{ key: 'pt', title: 'Portugal' }]} value="" onChange={() => {}} />)
    await userEvent.click(screen.getByRole('combobox', { name: /Place/ }))
    expect(statuses()).toEqual([''])
    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(statuses()).toEqual(['No options'])
  })

  it('in PhoneField', async () => {
    render(<PhoneField label="Phone" />)
    await userEvent.click(screen.getByRole('button', { name: /Portugal|Brazil|\+/ }))
    expect(statuses()).toEqual([''])
    await userEvent.keyboard('zzz')
    expect(statuses()).toEqual(['No countries found'])
  })
})
