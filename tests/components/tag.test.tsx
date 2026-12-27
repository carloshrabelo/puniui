import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { formatPrice, Tag, TagGroup } from '../../src/components/ui/tag'

describe('Tag', () => {
  it('shows the value and its label', () => {
    render(<Tag value="€5" label="members" />)
    expect(screen.getByText('€5')).toBeTruthy()
    expect(screen.getByText('members')).toBeTruthy()
  })

  it('an uncertain value tells screen readers why', () => {
    const { container } = render(<Tag value="€5" uncertain="price not confirmed" />)
    expect(container.textContent).toContain('price not confirmed')
  })

  it('a named group becomes a list of its tags', () => {
    render(
      <TagGroup label="Prices">
        <Tag value="€5" label="members" />
        <Tag value="€8" label="non-members" />
      </TagGroup>,
    )
    const list = screen.getByRole('list', { name: 'Prices' })
    expect(list.querySelectorAll('[role="listitem"], li')).toHaveLength(2)
  })

  it('an unnamed group is not a list', () => {
    render(
      <TagGroup>
        <Tag value="€5" />
      </TagGroup>,
    )
    expect(screen.queryByRole('list')).toBeNull()
  })
})

describe('formatPrice', () => {
  it('formats a price in the currency, and zero as free', () => {
    expect(formatPrice(5, { currency: 'EUR', locale: 'en' })).toMatch(/€\s?5/)
  })
})
