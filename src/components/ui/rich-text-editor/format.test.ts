// Run with: node --test src/components/ui/rich-text-editor/*.test.ts
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatRanges, fromMarkdown, linePrefix, toggleInline, toggleLines, toMarkdown } from './format.ts'

describe('toggleInline', () => {
  const cases = [
    ['Party', 'bold', '*Party*'],
    ['*Party*', 'bold', 'Party'],
    [' Saturday party ', 'italic', ' _Saturday party_ '],
    ['Cancelled', 'strike', '~Cancelled~'],
    ['Line 1\n\nLine 2', 'bold', '*Line 1*\n\n*Line 2*'],
    ['Line 1\nLine 2', 'mono', '```Line 1\nLine 2```'],
    ['```Line 1\nLine 2```', 'mono', 'Line 1\nLine 2'],
    ['10pm', 'code', '`10pm`'],
    ['  ', 'bold', '  '],
  ] as const
  for (const [text, format, expected] of cases)
    it(`${JSON.stringify(text)} + ${format}`, () => assert.equal(toggleInline(text, format), expected))
})

describe('toggleLines', () => {
  const cases = [
    ['Class\nParty', 'bullet', '- Class\n- Party'],
    ['- Class\n- Party', 'bullet', 'Class\nParty'],
    ['Class\n\nParty', 'numbered', '1. Class\n\n2. Party'],
    ['- Class\n- Party', 'numbered', '1. Class\n2. Party'],
    ['Booking only', 'quote', '> Booking only'],
    ['> Booking only', 'quote', 'Booking only'],
    ['', 'bullet', '- '],
    ['', 'numbered', '1. '],
  ] as const
  for (const [text, format, expected] of cases)
    it(`${JSON.stringify(text)} + ${format}`, () => assert.equal(toggleLines(text, format), expected))
})

describe('formatRanges', () => {
  const found = (text: string) => formatRanges(text).map(({ format, start, end }) => [format, text.slice(start, end)])

  it('finds each format', () => {
    assert.deepEqual(found('Party on *Saturday*'), [['bold', '*Saturday*']])
    assert.deepEqual(found('*_all_*'), [
      ['bold', '*_all_*'],
      ['italic', '_all_'],
    ])
    assert.deepEqual(found('~cancelled~ and `10pm`'), [
      ['strike', '~cancelled~'],
      ['code', '`10pm`'],
    ])
    assert.deepEqual(found('```line 1\nline *2*```'), [['mono', '```line 1\nline *2*```']])
    assert.deepEqual(found('*x*'), [['bold', '*x*']])
  })

  for (const text of ['* not *', 'a*b*c', '*no end', 'name_with_underscores', '*line 1\nline 2*', '2*3*4'])
    it(`leaves ${JSON.stringify(text)} alone`, () => assert.deepEqual(found(text), []))
})

describe('linePrefix', () => {
  it('reads list and quote prefixes', () => {
    assert.deepEqual(linePrefix('- item'), { format: 'bullet', length: 2 })
    assert.deepEqual(linePrefix('12. item'), { format: 'numbered', length: 4 })
    assert.deepEqual(linePrefix('> quote'), { format: 'quote', length: 2 })
    assert.equal(linePrefix('-not a list'), undefined)
  })
})

describe('Markdown', () => {
  it('doubles bold and strike markers', () => {
    assert.equal(toMarkdown('*bold*, _italic_, ~strike~ and `code`'), '**bold**, _italic_, ~~strike~~ and `code`')
    assert.equal(toMarkdown('*_both_*'), '**_both_**')
    assert.equal(toMarkdown('2*3*4 stays'), '2*3*4 stays')
  })

  it('reads Markdown back', () => {
    assert.equal(fromMarkdown('**bold**, *italic*, _italic_ and ~~strike~~'), '*bold*, _italic_, _italic_ and ~strike~')
    assert.equal(fromMarkdown('`**not bold**` and ```\n*code*\n```'), '`**not bold**` and ```\n*code*\n```')
  })

  it('round-trips', () => {
    for (const text of ['*bold* _italic_ ~strike~', '- *one*\n- ~two~', '*_both_*', 'plain'])
      assert.equal(fromMarkdown(toMarkdown(text)), text)
  })
})
