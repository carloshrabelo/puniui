// The tokens of src/styles/theme.css, read from the file itself so the docs never drift from it.
import themeCss from '../../styles/theme.css?raw'

export type Token = {
  name: string
  light: string
  dark?: string
  /** The comment after the declaration in theme.css, e.g. a contrast ratio. */
  note?: string
  /** Whether shadcn/ui has this token too; the rest are PuniUI extensions. */
  shadcn: boolean
  /** The Tailwind colour name (`bg-…`, `text-…`, `border-…`), when there is one. */
  utility?: string
}

const SHADCN = new Set([
  'radius',
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
])

// Every `selector { … }` block in the file, in order: the chart tokens live in their own block at the end.
function block(selector: string): Map<string, { value: string; note?: string }> {
  const tokens = new Map<string, { value: string; note?: string }>()
  for (let start = themeCss.indexOf(`\n${selector} {`); start !== -1; start = themeCss.indexOf(`\n${selector} {`, start + 1)) {
    const body = themeCss.slice(start, themeCss.indexOf('\n}', start + 1))
    for (const [, name, value, note] of body.matchAll(/--([\w-]+):\s*([^;]+);[ \t]*(?:\/\*\s*(.*?)\s*\*\/)?/g))
      tokens.set(name, { value: value.trim(), note })
  }
  return tokens
}

const utilities = new Set([...themeCss.matchAll(/--color-([\w-]+):/g)].map(([, name]) => name))
const light = block(':root')
const dark = block('.dark')

export const tokens: Token[] = [...light].map(([name, { value, note }]) => ({
  name,
  light: value,
  dark: dark.get(name)?.value,
  note: note ?? dark.get(name)?.note,
  shadcn: SHADCN.has(name),
  utility: utilities.has(name) ? name : undefined,
}))

export const token = (name: string) => tokens.find((t) => t.name === name)

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
