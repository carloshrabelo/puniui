import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { segments } from './segments.ts'

const runs = (text: string, decorations: Parameters<typeof segments>[1]) =>
  segments(text, decorations).map((s) => [s.text, s.className, s.chip ? 'chip' : s.marker ? 'marker' : ''])

describe('segments', () => {
  it('keeps plain text whole', () => {
    assert.deepEqual(runs('hello', []), [['hello', '', '']])
    assert.deepEqual(runs('', []), [])
  })

  it('adds up the classes of overlapping marks', () => {
    assert.deepEqual(
      runs('a bold italic b', [
        { start: 2, end: 13, className: 'b' },
        { start: 7, end: 13, className: 'i' },
      ]),
      [
        ['a ', '', ''],
        ['bold ', 'b', ''],
        ['italic', 'b i', ''],
        [' b', '', ''],
      ],
    )
  })

  it('makes a chip of an atomic piece, with the marks around it', () => {
    assert.deepEqual(
      runs('hi @ana!', [
        { start: 3, end: 7, atomic: true, className: 'chip' },
        { start: 0, end: 8, className: 'b' },
        { start: 4, end: 5, className: 'cut' },
      ]),
      [
        ['hi ', 'b', ''],
        ['@ana', 'b', 'chip'],
        ['!', 'b', ''],
      ],
    )
  })

  it('drops atomic pieces that overlap an earlier one', () => {
    const chips = segments('@ana.lima', [
      { start: 0, end: 4, atomic: true },
      { start: 0, end: 9, atomic: true },
      { start: 5, end: 9, atomic: true },
    ]).filter((s) => s.chip)
    assert.deepEqual(
      chips.map((s) => s.text),
      ['@ana.lima'],
    )
  })

  it('marks syntax characters', () => {
    assert.deepEqual(
      runs('*b*', [
        { start: 0, end: 3, className: 'bold' },
        { start: 0, end: 1, className: 'dim', marker: true },
        { start: 2, end: 3, className: 'dim', marker: true },
      ]),
      [
        ['*', 'bold dim', 'marker'],
        ['b', 'bold', ''],
        ['*', 'bold dim', 'marker'],
      ],
    )
  })

  it('ignores ranges outside the text', () => {
    assert.deepEqual(runs('abc', [{ start: 2, end: 9, className: 'x' }]), [['abc', '', '']])
  })
})
