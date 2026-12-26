import type { ReactNode } from 'react'
import { fold, matchesAll } from '../../../../lib/match-ranges.ts'

// The parts of the mentions plugin that do not need the DOM: finding mentions in the text and searching people.

/** Someone who can be mentioned. */
export type MentionPerson = {
  /** Written after the trigger: `@ana.lima`. Letters, digits, `_` and `.`. */
  handle: string
  /** Shown in the list, and in the chip with `chip: 'name'`. */
  name?: string
  /** Shown after the name in the list, e.g. the role. Also searched. */
  description?: string
  icon?: ReactNode
  /** People with the same group are listed under it, in the order of the first person of each group. */
  group?: string
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')

/** The mention being typed right before the caret: where its trigger starts and the text after it. */
export function mentionQuery(before: string, trigger = '@'): { start: number; query: string } | null {
  const t = escape(trigger)
  const match = before.match(new RegExp(`(?<![\\p{L}\\p{N}_.${t}/])${t}([\\p{L}\\p{N}_.]{0,40})$`, 'u'))
  return match ? { start: match.index!, query: match[1] } : null
}

/** Every mention in the text: [start, end) with the trigger, and the handle. A trailing dot ends the sentence, not the handle. */
export function findMentions(text: string, trigger = '@'): { start: number; end: number; handle: string }[] {
  const t = escape(trigger)
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}_.${t}/])${t}([\\p{L}\\p{N}_](?:[\\p{L}\\p{N}_.]*[\\p{L}\\p{N}_])?)`, 'gu')
  return [...text.matchAll(pattern)].map((match) => ({ start: match.index, end: match.index + match[0].length, handle: match[1] }))
}

/**
 * People who match the query: those whose handle starts with it first, then by every word of it in the handle, name
 * or description (accents and case ignored). Grouped, in the order of the first person of each group.
 */
export function suggestPeople(people: readonly MentionPerson[], query: string): MentionPerson[] {
  const q = fold(query)
  const found = people.filter(
    (person) =>
      !q || fold(person.handle).includes(q) || matchesAll(`${person.handle} ${person.name ?? ''} ${person.description ?? ''}`, query),
  )
  const groups = [...new Set(people.map((person) => person.group))]
  const rank = (person: MentionPerson) => (q && fold(person.handle).startsWith(q) ? 0 : 1)
  return found.toSorted((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || rank(a) - rank(b))
}
