/**
 * Checks that every documentation page declares one known status, and that
 * the sidebar tag (<Meta tags>) matches the tag shown in the page header.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { isPageStatus } from '../src/docs/status.ts'

const docsDir = join(import.meta.dirname, '..', 'src', 'docs')
const errors: string[] = []

for (const entry of readdirSync(docsDir, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue

  const path = join(entry.parentPath, entry.name)
  const file = relative(process.cwd(), path)
  const source = readFileSync(path, 'utf8')

  const metaTags = [...(source.match(/<Meta[^>]*tags=\{\[([^\]]*)\]\}/)?.[1] ?? '').matchAll(/'([^']+)'/g)]
    .map(([, tag]) => tag)
    .filter(isPageStatus)
  const headerStatus = source.match(/<PageHeader[^>]*status="([^"]+)"/)?.[1]

  if (metaTags.length !== 1) errors.push(`${file}: expected exactly one status in <Meta tags>, found ${metaTags.length}`)
  if (!headerStatus) errors.push(`${file}: missing <PageHeader status>`)
  else if (!isPageStatus(headerStatus)) errors.push(`${file}: unknown status "${headerStatus}"`)
  else if (metaTags.length === 1 && metaTags[0] !== headerStatus)
    errors.push(`${file}: sidebar status "${metaTags[0]}" does not match header status "${headerStatus}"`)
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('All documentation pages have a consistent status.')
