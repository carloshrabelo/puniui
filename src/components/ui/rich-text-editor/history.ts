import type { TextRange } from './types'

export type HistoryEntry = { text: string; selection: TextRange }

/** Typing within this time (ms) of the last change joins the same undo step. */
const MERGE_WINDOW = 1000
const LIMIT = 200

/**
 * The undo stack of the editor. The editor redraws the text as it is typed, which breaks the browser's own undo, so it
 * keeps its own: one step per toolbar action, paste or suggestion, and one per burst of typing (a new word starts a
 * new step).
 */
export class History {
  private entries: HistoryEntry[]
  private index = 0
  private lastMerge = 0

  constructor(initial: HistoryEntry) {
    this.entries = [initial]
  }

  get current(): HistoryEntry {
    return this.entries[this.index]
  }

  /** Records a change. `typing`: it may join the previous step (same burst of typing, no new word). */
  push(entry: HistoryEntry, typing = false, now = Date.now()) {
    if (entry.text === this.current.text) {
      // Only the caret moved: keep where it is for the next undo.
      this.entries[this.index] = { ...this.current, selection: entry.selection }
      return
    }
    // A letter typed after a space starts a new word, and a new step.
    const before = this.current.text[this.current.selection.end - 1] ?? ''
    const typed = entry.text[entry.selection.end - 1] ?? ''
    const newWord = /\s/.test(before) && !/\s/.test(typed)
    const merge = typing && this.index > 0 && now - this.lastMerge < MERGE_WINDOW && !newWord
    this.entries.length = this.index + 1
    if (merge) this.entries[this.index] = entry
    else this.entries.push(entry)
    if (this.entries.length > LIMIT) this.entries.shift()
    this.index = this.entries.length - 1
    this.lastMerge = typing ? now : 0
  }

  /** Starts over from the text (a new value from outside). */
  reset(entry: HistoryEntry) {
    this.entries = [entry]
    this.index = 0
    this.lastMerge = 0
  }

  canUndo = () => this.index > 0
  canRedo = () => this.index < this.entries.length - 1

  undo(): HistoryEntry | undefined {
    if (!this.canUndo()) return undefined
    this.index -= 1
    this.lastMerge = 0
    return this.current
  }

  redo(): HistoryEntry | undefined {
    if (!this.canRedo()) return undefined
    this.index += 1
    this.lastMerge = 0
    return this.current
  }
}
