import { fold } from '../../../../lib/match-ranges'
import { HashIcon } from '../../icons'
import type { RichTextPlugin } from '../types'

export type HashtagsOptions = {
  /** Tags suggested after `#`. Without them nothing is suggested, but hashtags are still highlighted. */
  tags?: readonly string[]
  /** Classes of a hashtag in the text. */
  className?: string
  /** Name of the toolbar button, which types `#`. `null` hides it. */
  buttonLabel?: string | null
}

const TAG = /(?<![\p{L}\p{N}_#&])#([\p{L}\p{N}_]+)/gu
const TYPING = /(?<![\p{L}\p{N}_#&])#([\p{L}\p{N}_]*)$/u

/** An example plugin: highlights #hashtags (a mark, not a chip, so they stay editable) and suggests known tags. */
export function hashtagsPlugin({
  tags = [],
  className = 'font-bold text-secondary-foreground',
  buttonLabel = 'Add a hashtag',
}: HashtagsOptions = {}): RichTextPlugin {
  return {
    name: 'hashtags',
    toolbar:
      buttonLabel === null
        ? []
        : [
            {
              key: 'hashtag',
              label: buttonLabel,
              icon: <HashIcon />,
              run: (editor) => {
                const before = editor.getText()[editor.getSelection().start - 1]
                editor.insertText(before === undefined || /\s/.test(before) ? '#' : ' #')
              },
            },
          ],
    decorate: (text) => [...text.matchAll(TAG)].map((match) => ({ start: match.index, end: match.index + match[0].length, className })),
    suggest: tags.length
      ? {
          label: 'Tags',
          match: (before) => {
            const match = before.match(TYPING)
            return match ? { start: match.index!, query: match[1] } : null
          },
          items: (query) =>
            tags
              .filter((tag) => fold(tag).startsWith(fold(query)) && fold(tag) !== fold(query))
              .map((tag) => ({ key: tag, label: `#${tag}`, text: `#${tag} ` })),
        }
      : undefined,
  }
}
