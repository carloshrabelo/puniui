import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from '../../src/components/ui/pagination'

function Controlled({ count = 10, start = 1 }: { count?: number; start?: number }) {
  const [page, setPage] = useState(start)
  return <Pagination count={count} page={page} onChange={setPage} label="Pages" />
}

const current = () => screen.getByRole('button', { current: 'page' }).textContent

describe('Pagination', () => {
  it('is a named navigation with the current page marked', () => {
    render(<Controlled start={3} />)
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeTruthy()
    expect(current()).toBe('3')
    expect(screen.getByRole('button', { current: 'page' }).getAttribute('aria-label')).toBe('page 3')
  })

  it('goes to a page, to the next and to the previous', async () => {
    render(<Controlled start={3} />)
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 4' }))
    expect(current()).toBe('4')
    await userEvent.click(screen.getByRole('button', { name: 'Go to next page' }))
    expect(current()).toBe('5')
    await userEvent.click(screen.getByRole('button', { name: 'Go to previous page' }))
    expect(current()).toBe('4')
  })

  it('cannot go before the first page or after the last', () => {
    const onChange = vi.fn()
    const { rerender } = render(<Pagination count={5} page={1} onChange={onChange} />)
    expect((screen.getByRole('button', { name: 'Go to previous page' }) as HTMLButtonElement).disabled).toBe(true)
    rerender(<Pagination count={5} page={5} onChange={onChange} />)
    expect((screen.getByRole('button', { name: 'Go to next page' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('shortens long ranges with ellipses around the current page', () => {
    render(<Controlled count={20} start={10} />)
    const pages = screen.getAllByRole('button', { name: /page \d+$/ }).map((button) => button.textContent)
    expect(pages).toEqual(['1', '9', '10', '11', '20'])
  })

  it('renders links with getHref', () => {
    render(<Pagination count={3} page={1} getHref={(page) => `?page=${page}`} />)
    expect(screen.getByRole('link', { name: 'Go to page 2' }).getAttribute('href')).toBe('?page=2')
  })

  it.each(['buttons', 'links'])('keeps the focus when next runs out of pages (%s)', async (kind) => {
    function Pages() {
      const [page, setPage] = useState(2)
      return (
        <Pagination
          count={3}
          page={page}
          onChange={setPage}
          getHref={kind === 'links' ? (target) => `#${target}` : undefined}
          renderLink={({ href, ...props }) => (
            <a
              href={href}
              onClick={(event) => {
                event.preventDefault()
                setPage(Number(href.slice(1)))
              }}
              {...props}
            />
          )}
        />
      )
    }
    render(<Pages />)
    screen.getByRole(kind === 'links' ? 'link' : 'button', { name: 'Go to next page' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('page 3')
  })

  it('does not take the focus when the page changes from elsewhere', () => {
    const { rerender } = render(<Pagination count={3} page={2} />)
    rerender(<Pagination count={3} page={3} />)
    expect(document.activeElement).toBe(document.body)
  })
})
