import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { History } from './history.ts'

const at = (text: string) => ({ text, selection: { start: text.length, end: text.length } })

describe('History', () => {
  it('joins a burst of typing into one step, and a new word starts another', () => {
    const history = new History(at(''))
    history.push(at('h'), true, 0)
    history.push(at('hi'), true, 100)
    history.push(at('hi '), true, 200)
    history.push(at('hi t'), true, 300)
    history.push(at('hi th'), true, 400)
    assert.equal(history.undo()?.text, 'hi ')
    assert.equal(history.undo()?.text, '')
    assert.equal(history.undo(), undefined)
    assert.equal(history.redo()?.text, 'hi ')
    assert.equal(history.redo()?.text, 'hi th')
  })

  it('starts a new step after a pause, and for every action', () => {
    const history = new History(at(''))
    history.push(at('a'), true, 0)
    history.push(at('ab'), true, 5000)
    history.push(at('*ab*'), false, 5100)
    assert.equal(history.undo()?.text, 'ab')
    assert.equal(history.undo()?.text, 'a')
  })

  it('drops the redo steps after a new change', () => {
    const history = new History(at(''))
    history.push(at('one'), false)
    history.undo()
    history.push(at('two'), false)
    assert.equal(history.canRedo(), false)
    assert.equal(history.undo()?.text, '')
  })

  it('only moves the caret when the text is the same', () => {
    const history = new History(at('abc'))
    history.push({ text: 'abc', selection: { start: 1, end: 1 } })
    assert.equal(history.canUndo(), false)
    assert.deepEqual(history.current.selection, { start: 1, end: 1 })
  })
})
