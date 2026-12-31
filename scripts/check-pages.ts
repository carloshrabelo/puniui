/**
 * Checks that every documentation page declares one known status, and that the sidebar tag matches the tag shown in
 * the page header. The sidebar tag lives in the page's <Meta tags>, or, for a page attached to stories with
 * <Meta of={...} />, in the `tags` of that stories file's meta.
 *
 * A page can also be marked as new: the `new` tag and <PageHeader isNew>, both or neither.
 *
 * It also checks the component page template (README, "Writing a component page"). Every page under
 * src/docs/components/ ends with an "## Accessibility" section followed by an "## API" section.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { isPageStatus, NEW_TAG } from '../src/docs/_shared/status.ts'

const docsDir = join(import.meta.dirname, '..', 'src', 'docs')
const errors: string[] = []

const tagsIn = (tagList: string | undefined) => [...(tagList ?? '').matchAll(/'([^']+)'/g)].map(([, tag]) => tag)

function sidebarTags(source: string, path: string): string[] | string {
  const attachedTo = source.match(/<Meta\s+of=\{(\w+)\}/)?.[1]
  if (!attachedTo) return tagsIn(source.match(/<Meta[^>]*tags=\{\[([^\]]*)\]\}/)?.[1])

  const importPath = source.match(new RegExp(`import \\* as ${attachedTo} from '([^']+)'`))?.[1]
  if (!importPath) return `cannot find the import of ${attachedTo}`
  const stories = readFileSync(join(dirname(path), `${importPath}.tsx`), 'utf8')
  return tagsIn(stories.match(/\btags:\s*\[([^\]]*)\]/)?.[1])
}

for (const entry of readdirSync(docsDir, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue

  const path = join(entry.parentPath, entry.name)
  const file = relative(process.cwd(), path)
  const source = readFileSync(path, 'utf8')

  const tags = sidebarTags(source, path)
  const sidebar = typeof tags === 'string' ? tags : tags.filter(isPageStatus)
  const headerStatus = source.match(/<PageHeader[^>]*?status="([^"]+)"/)?.[1]

  if (typeof sidebar === 'string') errors.push(`${file}: ${sidebar}`)
  else if (sidebar.length !== 1) errors.push(`${file}: expected exactly one status in the sidebar tags, found ${sidebar.length}`)
  if (!headerStatus) errors.push(`${file}: missing <PageHeader status>`)
  else if (!isPageStatus(headerStatus)) errors.push(`${file}: unknown status "${headerStatus}"`)
  else if (Array.isArray(sidebar) && sidebar.length === 1 && sidebar[0] !== headerStatus)
    errors.push(`${file}: sidebar status "${sidebar[0]}" does not match header status "${headerStatus}"`)

  if (Array.isArray(tags) && tags.includes(NEW_TAG) !== /<PageHeader[^>]*?\sisNew\b/.test(source))
    errors.push(`${file}: the "${NEW_TAG}" tag and <PageHeader isNew> must be set together`)

  // Component pages follow one template: their last two sections are Accessibility, then API.
  if (relative(docsDir, path).startsWith('components/')) {
    const sections = [...source.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading.trim())
    if (sections.slice(-2).join(' / ') !== 'Accessibility / API')
      errors.push(`${file}: a component page must end with the sections "## Accessibility" and then "## API"`)
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('All documentation pages have a consistent status, and component pages end with Accessibility and API.')
