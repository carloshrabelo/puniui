import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { findMentions, type MentionPerson, mentionQuery, suggestPeople } from './mention-utils.ts'

describe('mentionQuery', () => {
  it('reads the mention at the caret, with what was typed', () => {
    assert.deepEqual(mentionQuery('Hello @'), { start: 6, query: '' })
    assert.deepEqual(mentionQuery('Hello @ana.l'), { start: 6, query: 'ana.l' })
    assert.deepEqual(mentionQuery('@ana'), { start: 0, query: 'ana' })
    assert.deepEqual(mentionQuery('DJ +team', '+'), { start: 3, query: 'team' })
  })

  it('ignores e-mails and finished mentions', () => {
    assert.equal(mentionQuery('mail me@example'), null)
    assert.equal(mentionQuery('@ana '), null)
    assert.equal(mentionQuery('no mention'), null)
    assert.equal(mentionQuery('site.com/@ana'), null)
  })
})

describe('findMentions', () => {
  it('finds every mention, without the dot that ends the sentence', () => {
    assert.deepEqual(findMentions('Thanks @ana.lima and @bruno.'), [
      { start: 7, end: 16, handle: 'ana.lima' },
      { start: 21, end: 27, handle: 'bruno' },
    ])
    assert.deepEqual(findMentions('mail ana@example.com'), [])
  })
})

describe('suggestPeople', () => {
  const people: MentionPerson[] = [
    { handle: 'carla', name: 'Carla Dias', group: 'Teachers' },
    { handle: 'ana.lima', name: 'Ana Lima', group: 'DJs' },
    { handle: 'joana', name: 'Joana Ávila', description: 'Salsa', group: 'Teachers' },
    { handle: 'bruno', name: 'Bruno Costa', group: 'DJs' },
  ]
  const handles = (query: string) => suggestPeople(people, query).map((person) => person.handle)

  it('lists everyone by group with no query', () => {
    assert.deepEqual(handles(''), ['carla', 'joana', 'ana.lima', 'bruno'])
  })

  it('puts handles that start with the query first, within each group', () => {
    assert.deepEqual(handles('an'), ['joana', 'ana.lima'])
    assert.deepEqual(handles('a'), ['carla', 'joana', 'ana.lima', 'bruno'])
  })

  it('searches names and descriptions, ignoring accents', () => {
    assert.deepEqual(handles('avila'), ['joana'])
    assert.deepEqual(handles('salsa'), ['joana'])
    assert.deepEqual(handles('costa'), ['bruno'])
  })
})
