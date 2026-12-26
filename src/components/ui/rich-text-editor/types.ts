import type { ReactNode } from 'react'

/** A piece of the text, in characters: [start, end). */
export type TextRange = { start: number; end: number }

/** How a plugin shows a piece of the text. The text itself (and the value) does not change. */
export type Decoration = TextRange & {
  /** Classes of the piece. Marks combine: bold inside italic gets both. */
  className?: string
  /**
   * Shown as one unit (a chip): the caret skips over it and Backspace deletes it whole. Atomic pieces never overlap:
   * the first one wins.
   */
  atomic?: boolean
  /** Syntax characters, such as the asterisks of `*bold*`: shown in the editor, hidden by RichTextView. */
  marker?: boolean
  /** Shown instead of the text of an atomic piece, e.g. the person's name for `@ana.lima`. */
  display?: string
  /** Native tooltip of an atomic piece. */
  title?: string
  /** `data-*` attributes of an atomic piece: `{ mention: 'ana' }` becomes `data-mention="ana"`. */
  data?: Record<string, string>
}

export type DecorateContext = {
  /**
   * Where the caret is while the user is typing, or null (after a click, the arrow keys or without focus). A plugin
   * can leave the word being typed alone, so it does not turn into a chip before it is finished.
   */
  caret: number | null
}

/** What plugins (and the `ref`) can do with the editor. Every change is one undo step. */
export type RichTextEditorApi = {
  /** The text being edited (before the plugins' `serialize`). */
  getText: () => string
  /** The selection, or the last one when the editor does not have focus. */
  getSelection: () => TextRange
  setSelection: (start: number, end?: number) => void
  /**
   * Replaces a piece of the text. The selection goes to the end of the new text, around it with `'inserted'`, or to
   * the given range.
   */
  replace: (range: TextRange, text: string, select?: 'end' | 'inserted' | TextRange) => void
  /** Replaces the selection with the text (or inserts it at the caret). */
  insertText: (text: string) => void
  /** Swaps the selected text for `transform(selected)` and selects the result. With nothing selected, inserts `empty`. */
  transformSelection: (transform: (selected: string) => string, empty?: { text: string; caret: number }) => void
  /** Swaps the whole lines the selection touches for `transform(lines)`. */
  transformLines: (transform: (lines: string) => string) => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  focus: () => void
}

/** A button of the toolbar. */
export type ToolbarItem = {
  key: string
  /** Accessible name and tooltip. */
  label: string
  icon: ReactNode
  /** Shown after the label, e.g. `Mod+B` (Mod is ⌘ on Apple devices and Ctrl elsewhere). */
  shortcut?: string
  run: (editor: RichTextEditorApi) => void
  /** Greyed out, e.g. Undo with nothing to undo. Checked again after every change. */
  disabled?: (editor: RichTextEditorApi) => boolean
}

/** A key combination, e.g. `Mod+B` or `Mod+Shift+X`. `run` returns false to let the key through. */
export type Shortcut = { key: string; run: (editor: RichTextEditorApi) => boolean | void }

/** One suggestion at the caret. */
export type SuggestionItem = {
  key: string
  /** Shown in the list. */
  label: ReactNode
  /** Shown in smaller text after the label. */
  description?: ReactNode
  icon?: ReactNode
  /** Items with the same group are listed under its name. Items should come sorted by group. */
  group?: string
  disabled?: boolean
  /** Inserted in place of the trigger and the query (e.g. `@ana.lima `), or a function of the chosen variant. */
  text: string | ((variant: SuggestionVariant | undefined) => string)
}

/** An option shown above the suggestions, e.g. the role written before a person ("DJ @ana"). */
export type SuggestionVariant = { key: string; label: string; title?: string }

/** Suggestions that open at the caret while a trigger (such as `@`) is being typed. */
export type Suggester = {
  /**
   * The trigger being typed right before the caret, if any: where it starts in `before` and the text after it.
   * Return null when there is nothing to suggest.
   */
  match: (before: string) => { start: number; query: string } | null
  items: (query: string) => readonly SuggestionItem[]
  /** Name of the list, for screen readers. */
  label?: string
  /** Shown when nothing matches; without it the list stays closed. */
  emptyText?: string
  /** Options above the list (Alt+← and Alt+→ change them from the keyboard). The first one is chosen at first. */
  variants?: readonly SuggestionVariant[]
}

/**
 * Adds to the editor: decorations (marks and chips), toolbar buttons, shortcuts, suggestions at the caret, and a
 * conversion between the stored value and the text being edited.
 */
export type RichTextPlugin = {
  name: string
  decorate?: (text: string, context: DecorateContext) => readonly Decoration[]
  toolbar?: readonly ToolbarItem[]
  shortcuts?: readonly Shortcut[]
  suggest?: Suggester
  /** Stored value → text being edited. Plugins parse in reverse order. */
  parse?: (value: string) => string
  /** Text being edited → stored value. Plugins serialize in order. */
  serialize?: (text: string) => string
}
