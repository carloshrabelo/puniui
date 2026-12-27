import { AtIcon } from '../../icons'
import type { Decoration, RichTextEditorApi, RichTextPlugin, SuggestionItem, SuggestionVariant } from '../types'
import { findMentions, type MentionPerson, mentionQuery, suggestPeople } from './mention-utils'

export type { MentionPerson } from './mention-utils'

/** A word written before the mention, chosen above the list: "DJ @ana", "Teacher @ana". */
export type MentionPrefix = SuggestionVariant & {
  /** Inserted before the mention, with its space: `'DJ '`. Empty for none. */
  text: string
}

export type MentionsOptions = {
  people: readonly MentionPerson[]
  /** The character that starts a mention. */
  trigger?: string
  /** Words that can go before the mention. Put an empty one (`text: ''`) first to make "none" the default. */
  prefixes?: readonly MentionPrefix[]
  /** What the chip shows: the person's name (the default) or the handle. The value always keeps `@handle`. */
  chip?: 'name' | 'handle'
  /** Classes of the chip. */
  chipClassName?: string
  /** The text inserted for a person. `@handle` by default; `Name (@handle)` also works (only `@handle` becomes a chip). */
  format?: (person: MentionPerson, trigger: string) => string
  /** Name of the list, for screen readers. */
  label?: string
  /** Shown when nobody matches. */
  emptyText?: string
  /** At most this many people in the list. */
  limit?: number
  /** Name of the toolbar button, which types the trigger. `null` hides it. */
  buttonLabel?: string | null
  /** Plugin name, to tell several mention plugins apart (people with `@`, teams with `+`). */
  name?: string
}

const CHIP = 'rounded-lg bg-primary/15 px-1.5 font-bold text-primary-ink'

/**
 * Mentions: typing the trigger (`@`) suggests people at the caret, and a known `@handle` in the text shows as a chip
 * with the person's name. The value keeps the plain `@handle`.
 */
export function mentionsPlugin({
  people,
  trigger = '@',
  prefixes,
  chip = 'name',
  chipClassName = CHIP,
  format = (person, t) => `${t}${person.handle}`,
  label = 'People',
  emptyText = 'Nobody matches',
  limit = 50,
  buttonLabel = 'Mention someone',
  name = 'mentions',
}: MentionsOptions): RichTextPlugin {
  const byHandle = new Map(people.map((person) => [person.handle.toLowerCase(), person]))

  const typeTrigger = (editor: RichTextEditorApi) => {
    const { start } = editor.getSelection()
    const before = editor.getText()[start - 1]
    editor.insertText(before === undefined || /\s/.test(before) ? trigger : ` ${trigger}`)
  }

  return {
    name,
    toolbar: buttonLabel === null ? [] : [{ key: `${name}-insert`, label: buttonLabel, icon: <AtIcon />, run: typeTrigger }],
    decorate: (text, { caret }) =>
      findMentions(text, trigger).flatMap(({ start, end, handle }): Decoration[] => {
        const person = byHandle.get(handle.toLowerCase())
        // Still being typed: no chip until the caret leaves it.
        if (!person || caret === end) return []
        return [
          {
            start,
            end,
            atomic: true,
            className: chipClassName,
            display: chip === 'name' && person.name ? person.name : `${trigger}${person.handle}`,
            title: `${trigger}${person.handle}`,
            data: { mention: person.handle },
          },
        ]
      }),
    suggest: {
      label,
      emptyText,
      variants: prefixes,
      match: (before) => mentionQuery(before, trigger),
      items: (query) =>
        suggestPeople(people, query)
          .slice(0, limit)
          .map((person): SuggestionItem => ({
            key: person.handle,
            label: person.name ?? `${trigger}${person.handle}`,
            description: person.name ? `${trigger}${person.handle}` : person.description,
            icon: person.icon,
            group: person.group,
            text: (variant) => `${(variant as MentionPrefix | undefined)?.text ?? ''}${format(person, trigger)} `,
          })),
    },
  }
}
