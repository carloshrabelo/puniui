import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tree, type TreeNode } from '../../src/components/ui/tree'

const nodes: TreeNode[] = [
  {
    key: 'lisbon',
    title: 'Lisbon',
    children: [
      { key: 'alfama', title: 'Alfama' },
      { key: 'baixa', title: 'Baixa' },
    ],
  },
  { key: 'porto', title: 'Porto', children: [{ key: 'ribeira', title: 'Ribeira' }] },
  { key: 'faro', title: 'Faro', disabled: true },
]

const item = (name: string) => screen.getByRole('treeitem', { name: new RegExp(`^${name}`) })
const focusedTitle = () => document.activeElement?.textContent

describe('Tree', () => {
  it('is a named tree with collapsed parents', () => {
    render(<Tree nodes={nodes} label="Places" />)
    expect(screen.getByRole('tree', { name: 'Places' })).toBeTruthy()
    expect(item('Lisbon').getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('treeitem', { name: 'Alfama' })).toBeNull()
  })

  it('opens and closes with the arrow keys and moves between rows', async () => {
    render(<Tree nodes={nodes} label="Places" />)
    item('Lisbon').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(item('Lisbon').getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedTitle()).toContain('Alfama')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusedTitle()).toContain('Baixa')
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedTitle()).toContain('Lisbon')
    await userEvent.keyboard('{ArrowLeft}')
    expect(item('Lisbon').getAttribute('aria-expanded')).toBe('false')
  })

  it('Home and End jump to the first and last rows', async () => {
    render(<Tree nodes={nodes} label="Places" />)
    item('Lisbon').focus()
    await userEvent.keyboard('{End}')
    expect(focusedTitle()).toContain('Faro')
    await userEvent.keyboard('{Home}')
    expect(focusedTitle()).toContain('Lisbon')
  })

  it('selects with Enter when selectable', async () => {
    const onSelect = vi.fn()
    render(<Tree nodes={nodes} label="Places" selectable onSelect={onSelect} />)
    item('Porto').focus()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(['porto'], expect.objectContaining({ key: 'porto' }))
    expect(item('Porto').getAttribute('aria-selected')).toBe('true')
  })

  it('checking a parent checks its children', async () => {
    const onCheck = vi.fn()
    render(<Tree nodes={nodes} label="Places" checkable onCheck={onCheck} defaultExpandedKeys={['lisbon']} />)
    item('Lisbon').focus()
    await userEvent.keyboard(' ')
    const keys = onCheck.mock.calls.at(-1)![0] as string[]
    expect(keys).toEqual(expect.arrayContaining(['lisbon', 'alfama', 'baixa']))
    expect(item('Alfama').getAttribute('aria-checked')).toBe('true')
  })

  it('loads children on demand with loadData', async () => {
    const lazy: TreeNode[] = [{ key: 'sintra', title: 'Sintra' }]
    const loadData = vi.fn(async (node: TreeNode) => {
      lazy[0] = { ...node, children: [{ key: 'pena', title: 'Pena', isLeaf: true }] }
    })
    const { rerender } = render(<Tree nodes={lazy} label="Places" loadData={loadData} />)
    item('Sintra').focus()
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(loadData).toHaveBeenCalledOnce())
    rerender(<Tree nodes={[...lazy]} label="Places" loadData={loadData} />)
    await waitFor(() => expect(screen.getByRole('treeitem', { name: 'Pena' })).toBeTruthy())
  })
})
