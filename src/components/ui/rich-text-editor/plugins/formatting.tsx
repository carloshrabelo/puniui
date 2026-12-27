import type { ReactNode } from 'react'
import {
  formatRanges,
  fromMarkdown,
  type InlineFormat,
  type LineFormat,
  linePrefix,
  MARKER,
  toggleInline,
  toggleLines,
  toMarkdown,
} from '../format'
import { BoldIcon, BulletListIcon, CodeBlockIcon, CodeIcon, ItalicIcon, NumberedListIcon, QuoteIcon, StrikeIcon } from '../../icons'
import type { Decoration, RichTextPlugin, Shortcut, ToolbarItem } from '../types'

export type Format = InlineFormat | LineFormat

export type FormattingOptions = {
  /** The buttons, in order. All of them by default. */
  formats?: readonly Format[]
  /**
   * How the value is stored. The editor always shows WhatsApp's markers (`*bold*`, `~strike~`); with `markdown`
   * the value uses `**bold**`, `*italic*` and `~~strike~~` instead.
   */
  syntax?: 'whatsapp' | 'markdown'
  /** Names of the buttons, e.g. to translate them. */
  labels?: Partial<Record<Format, string>>
}

const FORMATS: Record<Format, { label: string; icon: ReactNode; shortcut?: string }> = {
  bold: { label: 'Bold', icon: <BoldIcon />, shortcut: 'Mod+B' },
  italic: { label: 'Italic', icon: <ItalicIcon />, shortcut: 'Mod+I' },
  strike: { label: 'Strikethrough', icon: <StrikeIcon />, shortcut: 'Mod+Shift+X' },
  code: { label: 'Code', icon: <CodeIcon />, shortcut: 'Mod+E' },
  mono: { label: 'Monospace block', icon: <CodeBlockIcon />, shortcut: 'Mod+Shift+E' },
  bullet: { label: 'Bulleted list', icon: <BulletListIcon />, shortcut: 'Mod+Shift+8' },
  numbered: { label: 'Numbered list', icon: <NumberedListIcon />, shortcut: 'Mod+Shift+7' },
  quote: { label: 'Quote', icon: <QuoteIcon />, shortcut: 'Mod+Shift+9' },
}

const ALL: readonly Format[] = ['bold', 'italic', 'strike', 'code', 'mono', 'bullet', 'numbered', 'quote']

/** How each format looks while editing. The markers keep the look and are dimmed. */
const FORMAT_CLASS: Record<InlineFormat, string> = {
  bold: 'font-extrabold',
  italic: 'italic',
  strike: 'line-through',
  mono: 'font-mono text-[0.92em]',
  code: 'rounded-md bg-muted px-0.5 font-mono text-[0.92em]',
}
const MARKER_CLASS = 'text-muted-foreground/70'
const PREFIX_CLASS = 'font-extrabold text-primary-ink'
const QUOTE_CLASS = 'text-muted-foreground italic'

const isInline = (format: Format): format is InlineFormat => format in MARKER

/** WhatsApp-style formatting: bold, italic, strikethrough, code, monospace blocks, lists and quotes. */
export function formattingPlugin({ formats = ALL, syntax = 'whatsapp', labels = {} }: FormattingOptions = {}): RichTextPlugin {
  const run = (format: Format) => (editor: Parameters<ToolbarItem['run']>[0]) => {
    if (isInline(format)) {
      const marker = MARKER[format]
      editor.transformSelection((text) => toggleInline(text, format), { text: marker + marker, caret: marker.length })
    } else editor.transformLines((text) => toggleLines(text, format))
  }

  const toolbar: ToolbarItem[] = formats.map((format) => ({
    key: format,
    label: labels[format] ?? FORMATS[format].label,
    icon: FORMATS[format].icon,
    shortcut: FORMATS[format].shortcut,
    run: run(format),
  }))
  const shortcuts: Shortcut[] = formats.flatMap((format) => {
    const key = FORMATS[format].shortcut
    return key ? [{ key, run: run(format) }] : []
  })

  return {
    name: 'formatting',
    toolbar,
    shortcuts,
    decorate: (text) => {
      const out: Decoration[] = []
      for (const { format, start, end, marker } of formatRanges(text)) {
        out.push({ start, end, className: FORMAT_CLASS[format] })
        out.push({ start, end: start + marker, className: MARKER_CLASS, marker: true })
        out.push({ start: end - marker, end, className: MARKER_CLASS, marker: true })
      }
      let lineStart = 0
      for (const line of text.split('\n')) {
        const prefix = linePrefix(line)
        if (prefix?.format === 'quote') {
          out.push({ start: lineStart, end: lineStart + line.length, className: QUOTE_CLASS })
          out.push({ start: lineStart, end: lineStart + prefix.length, className: MARKER_CLASS })
        } else if (prefix) out.push({ start: lineStart, end: lineStart + prefix.length, className: PREFIX_CLASS })
        lineStart += line.length + 1
      }
      return out
    },
    ...(syntax === 'markdown' ? { serialize: toMarkdown, parse: fromMarkdown } : {}),
  }
}
