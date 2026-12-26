/**
 * WhatsApp-style formatting on plain text: *bold*, _italic_, ~strike~, ```monospace```, `code`, lists ("- ", "1. ") and
 * quotes ("> "). Pure functions over the selected text: the editor swaps the selection for their result.
 */

export type InlineFormat = 'bold' | 'italic' | 'strike' | 'mono' | 'code'
export type LineFormat = 'bullet' | 'numbered' | 'quote'

export const MARKER: Record<InlineFormat, string> = { bold: '*', italic: '_', strike: '~', mono: '```', code: '`' }

const LINE_PREFIX: Record<LineFormat, RegExp> = { bullet: /^- /, numbered: /^\d+\. /, quote: /^> / }
const ANY_PREFIX = /^(?:- |\d+\. |> )/

/** Wraps (or unwraps, when already wrapped) a piece of text: spaces at its ends stay outside the markers. */
function wrapOne(text: string, marker: string): string {
  const [, lead, body, trail] = text.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? ['', '', text, '']
  if (!body) return text
  const wrapped = body.length >= marker.length * 2 && body.startsWith(marker) && body.endsWith(marker)
  return lead + (wrapped ? body.slice(marker.length, -marker.length) : `${marker}${body}${marker}`) + trail
}

/**
 * The selection with the format turned on or off. Bold, italic, strike and code apply line by line (each line with
 * text gets its own markers); monospace (```) can span several lines at once.
 */
export function toggleInline(text: string, format: InlineFormat): string {
  const marker = MARKER[format]
  if (format === 'mono') return wrapOne(text, marker)
  return text
    .split('\n')
    .map((line) => wrapOne(line, marker))
    .join('\n')
}

const prefix = (format: LineFormat, n: number) => (format === 'bullet' ? '- ' : format === 'numbered' ? `${n}. ` : '> ')

/**
 * Whole lines with the list or quote prefix. When every line with text already has it, it comes off; otherwise any
 * other prefix is swapped for it. Numbered lists count only the lines with text. An empty line gets just the prefix.
 */
export function toggleLines(text: string, format: LineFormat): string {
  const lines = text.split('\n')
  const filled = lines.filter((line) => line.trim())
  if (filled.length === 0) return `${text}${prefix(format, 1)}`
  const remove = filled.every((line) => LINE_PREFIX[format].test(line))
  let count = 0
  return lines
    .map((line) => {
      if (!line.trim()) return line
      if (remove) return line.replace(LINE_PREFIX[format], '')
      count += 1
      return prefix(format, count) + line.replace(ANY_PREFIX, '')
    })
    .join('\n')
}

/** A formatted piece of the text: [start, end) including the markers, and the length of the marker at each end. */
export type FormatRange = { format: InlineFormat; start: number; end: number; marker: number }

/**
 * A one-character marker (*, _, ~, `) the way WhatsApp reads it: it opens after the start, a space or punctuation and
 * before something that is not a space; it closes after something that is not a space and before the end, a space or
 * punctuation; all on one line.
 */
const inlinePattern = (marker: string) => {
  const m = marker === '*' ? '\\*' : marker
  return new RegExp(String.raw`(?<![\p{L}\p{N}${m}])${m}[^\s${m}](?:[^\n${m}]*?[^\s${m}])?${m}(?![\p{L}\p{N}${m}])`, 'gu')
}

const PATTERNS: [InlineFormat, RegExp][] = [
  ['bold', inlinePattern('*')],
  ['italic', inlinePattern('_')],
  ['strike', inlinePattern('~')],
  ['code', inlinePattern('`')],
]

/**
 * The formatted pieces of the text. Monospace (```) comes first and may span lines; nothing inside it is formatted.
 * The others can combine (*_like this_*). Sorted by start.
 */
export function formatRanges(text: string): FormatRange[] {
  const ranges: FormatRange[] = []
  for (const match of text.matchAll(/```(?=\S)[\s\S]*?\S```/g))
    ranges.push({ format: 'mono', start: match.index, end: match.index + match[0].length, marker: 3 })
  // Markers inside monospace do not count: those characters become letters for the search.
  let masked = text
  for (const { start, end } of ranges) masked = masked.slice(0, start) + 'x'.repeat(end - start) + masked.slice(end)
  for (const [format, pattern] of PATTERNS)
    for (const match of masked.matchAll(pattern)) ranges.push({ format, start: match.index, end: match.index + match[0].length, marker: 1 })
  return ranges.sort((a, b) => a.start - b.start || b.end - a.end)
}

/** The list or quote prefix at the start of a line ("- ", "12. ", "> "), or undefined. */
export function linePrefix(line: string): { format: LineFormat; length: number } | undefined {
  for (const format of ['bullet', 'numbered', 'quote'] as const) {
    const match = line.match(LINE_PREFIX[format])
    if (match) return { format, length: match[0].length }
  }
  return undefined
}

// Markdown, for values stored outside WhatsApp: **bold**, *italic*, ~~strike~~; `code` and ``` are the same.

/** WhatsApp text → Markdown: doubles the bold and strike markers. Italic stays `_x_`, which Markdown also reads. */
export function toMarkdown(text: string): string {
  const swap = new Map<number, string>()
  for (const { format, start, end } of formatRanges(text)) {
    if (format !== 'bold' && format !== 'strike') continue
    const doubled = format === 'bold' ? '**' : '~~'
    swap.set(start, doubled)
    swap.set(end - 1, doubled)
  }
  if (swap.size === 0) return text
  let out = ''
  for (let i = 0; i < text.length; i++) out += swap.get(i) ?? text[i]
  return out
}

/**
 * Markdown → WhatsApp text: **bold** → *bold*, *italic* → _italic_, ~~strike~~ → ~strike~. Code spans and blocks keep
 * their content.
 */
export function fromMarkdown(markdown: string): string {
  // Code (``` blocks and ` spans) is left as it is: the pieces between code are converted.
  return markdown
    .split(/(```[\s\S]*?```|`[^`\n]*`)/)
    .map((piece, index) =>
      index % 2 === 1
        ? piece
        : piece
            .replace(/(?<![*\p{L}\p{N}])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![*\p{L}\p{N}])/gu, '_$1_')
            .replace(/\*\*(?=\S)([^\n]*?\S)\*\*/g, '*$1*')
            .replace(/~~(?=\S)([^\n]*?\S)~~/g, '~$1~'),
    )
    .join('')
}
