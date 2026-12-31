/**
 * Writes llms.txt and llms-full.txt (https://llmstxt.org) into the Storybook build, so AI tools can read the docs as
 * text. Run after `storybook build`: the page list, titles and their stories come from the build's index.json.
 *
 * - llms.txt: one link per docs page, to its MDX source on GitHub, with the page's description and its components.
 * - llms-full.txt: every page's MDX followed by its stories (the working code of each demo), then the theme.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { navigationOrder } from '../.storybook/navigation.ts'

const SITE = 'https://carloshrabelo.dev/puniui'
const RAW = 'https://raw.githubusercontent.com/carloshrabelo/puniui/main'

const root = join(import.meta.dirname, '..')
const outDir = resolve(root, process.argv[2] ?? 'storybook-static')

type Entry = { id: string; title: string; type: string; importPath: string; storiesImports: string[] }
const index: { entries: Record<string, Entry> } = JSON.parse(readFileSync(join(outDir, 'index.json'), 'utf8'))

// Sidebar position of a title, so both files follow the navigation order.
type Order = (string | Order)[]
function rank(parts: string[], order: Order = navigationOrder): number[] {
  const [head, ...rest] = parts
  const at = order.findIndex((item) => item === head)
  if (at === -1) return [order.length]
  const children = order[at + 1]
  return [at, ...(rest.length && Array.isArray(children) ? rank(rest, children) : [])]
}
const compare = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1)
  return 0
}

const read = (importPath: string) => readFileSync(join(root, importPath), 'utf8')

// The library components a page documents: `component` and `subcomponents` of its stories, without the demos' own.
function componentsOf(stories: string[]) {
  const names = stories.flatMap((path) => {
    const source = read(path)
    const imports = [...source.matchAll(/^import \{([^}]*)\} from '[^']*\/components\/ui\/[^']*'/gm)].map((match) => match[1]).join()
    const meta = [source.match(/^ {2}component: (\w+)/m)?.[1], source.match(/^ {2}subcomponents: \{([^}]*)\}/m)?.[1]].join()
    return (meta.match(/\w+/g) ?? []).filter((name) => new RegExp(`\\b${name}\\b`).test(imports))
  })
  return [...new Set(names)]
}

const pages = Object.values(index.entries)
  .filter((entry) => entry.type === 'docs')
  .map((entry) => {
    const source = read(entry.importPath)
    const path = entry.importPath.replace(/^\.\//, '')
    const parts = entry.title.split('/')
    return {
      ...entry,
      path,
      parts,
      name: parts.at(-1)!,
      section: parts.slice(0, -1).join(' / '),
      description: source.match(/<PageHeader[^>]*?description="([^"]*)"/s)?.[1] ?? '',
      source,
    }
  })
  .sort((a, b) => compare(rank(a.parts), rank(b.parts)) || a.title.localeCompare(b.title))

const intro = [
  '# PuniUI',
  '',
  '> A soft, playful theme and set of React components for shadcn/ui and Tailwind CSS 4: 3D buttons with a base that sinks when pressed, rounded shapes, Nunito and Fredoka. It is not on npm: like shadcn/ui, you copy the theme, the helpers and the components you need into your project.',
  '',
  `- Docs: ${SITE}/`,
  '- Source: https://github.com/carloshrabelo/puniui',
  `- Every page with its demo code in one file: ${SITE}/llms-full.txt`,
  '',
  "Requires React 19 and Tailwind CSS 4. Component props follow MUI where they make sense (`variant`, `color`, `size`). Links below point to each page's MDX source; its demos are in the `.stories.tsx` file with the same name, next to it.",
]

// One heading per section, in the order sections first appear (a section's own pages can come after its subsections).
const sections = new Map<string, typeof pages>()
for (const page of pages) sections.set(page.section, [...(sections.get(page.section) ?? []), page])
const lines = [...intro]
for (const [section, sectionPages] of sections) {
  lines.push('', `## ${section}`, '')
  for (const page of sectionPages) {
    const components = componentsOf(page.storiesImports)
    // A page named after its only component already says it.
    const named = components.join() === page.name.replaceAll(' ', '')
    const text = [page.description, !named && components.length > 0 && `Components: ${components.map((name) => `\`${name}\``).join(', ')}.`]
    lines.push(`- [${page.name}](${RAW}/${page.path})${text.some(Boolean) ? `: ${text.filter(Boolean).join(' ')}` : ''}`)
  }
}
writeFileSync(join(outDir, 'llms.txt'), `${lines.join('\n')}\n`)

// The MDX without its imports and Storybook-only blocks, which mean nothing outside Storybook.
// <Source code={snippets.name} /> takes its code from a module the page imports; inline that string.
async function inlineSnippets(source: string, path: string) {
  for (const [, name, from] of source.matchAll(/^import \* as (\w+) from '(\.[^']+)'$/gm)) {
    if (!source.includes(`code={${name}.`)) continue
    const module: Record<string, unknown> = await import(join(root, dirname(path), `${from}.ts`))
    source = source.replace(new RegExp(`(<Source[^>]*code=)\\{${name}\\.(\\w+)\\}`, 'g'), (match, start: string, key: string) =>
      typeof module[key] === 'string' ? `${start}{${JSON.stringify(module[key])}}` : match,
    )
  }
  return source
}

const prose = (source: string) =>
  source
    .replace(/^import .*$/gm, '')
    .replace(/<Meta[^>]*\/>/g, '')
    .replace(/<PageHeader[^>]*\/>/gs, '')
    .replace(/<Canvas\s+of=\{\w+\.(\w+)\}[^>]*\/>/g, '(Demo: the `$1` story in the demo code below.)')
    .replace(/<Source([^>]*?)code=\{("(?:[^"\\]|\\.)*")\}[^>]*\/>/gs, (_, attrs: string, code: string) => {
      const language = attrs.match(/language="(\w+)"/)?.[1] ?? 'tsx'
      return `\`\`\`${language}\n${JSON.parse(code)}\n\`\`\``
    })
    .replace(/<Source[^>]*code=\{([\w.]+)\}[^>]*\/>/g, '(Code: `$1` in the demo code below.)')
    .replace(/<(Controls|ArgTypes|Primary|Stories|Description)\b[^>]*\/>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

const full = [...intro, '']
for (const page of pages) {
  full.push('', '---', '', `# ${page.title.replaceAll('/', ' / ')}`, '', `Source: ${RAW}/${page.path}`, '')
  if (page.description) full.push(page.description, '')
  full.push(prose(await inlineSnippets(page.source, page.path)))
  for (const stories of page.storiesImports) {
    const path = stories.replace(/^\.\//, '')
    full.push('', `## Demo code (${path})`, '', '```tsx', read(stories).trim(), '```')
  }
}
full.push('', '---', '', '# Theme (src/styles/theme.css)', '', '```css', read('src/styles/theme.css').trim(), '```')
writeFileSync(join(outDir, 'llms-full.txt'), `${full.join('\n')}\n`)

console.log(`llms.txt: ${pages.length} pages; llms-full.txt: ${(full.join('\n').length / 1024).toFixed(0)} KB`)
