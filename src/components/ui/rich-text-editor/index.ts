export { RichTextEditor, type RichTextEditorProps } from './rich-text-editor'
export { RichTextView, type RichTextViewProps } from './view'
export { formattingPlugin, type Format, type FormattingOptions } from './plugins/formatting'
export { type MentionPrefix, type MentionsOptions, mentionsPlugin } from './plugins/mentions'
export { findMentions, type MentionPerson, mentionQuery, suggestPeople } from './plugins/mention-utils'
export { hashtagsPlugin, type HashtagsOptions } from './plugins/hashtags'
export { historyPlugin } from './plugins/history'
export { formatRanges, fromMarkdown, type InlineFormat, type LineFormat, toggleInline, toggleLines, toMarkdown } from './format'
export type {
  DecorateContext,
  Decoration,
  RichTextEditorApi,
  RichTextPlugin,
  Shortcut,
  Suggester,
  SuggestionItem,
  SuggestionVariant,
  TextRange,
  ToolbarItem,
} from './types'
