/**
 * Prints how much each component adds to an app: every file in src/components/ui (and each folder's index.ts) is
 * bundled and minified on its own with esbuild, with React and the other npm packages left out, then gzipped.
 * Siblings it imports (button.tsx, lib/utils…) are counted in, as they would be when the file is copied in.
 *
 * `node scripts/size.ts` prints a Markdown table, largest first; with GITHUB_STEP_SUMMARY set it is also added to the
 * job summary.
 */
import { build } from 'esbuild'
import { appendFileSync, existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = join(import.meta.dirname, '..')
const uiDir = join(root, 'src', 'components', 'ui')

const entries: string[] = []
for (const entry of readdirSync(uiDir, { withFileTypes: true })) {
  const path = join(uiDir, entry.name)
  if (entry.isDirectory()) {
    for (const index of ['index.ts', 'index.tsx']) if (existsSync(join(path, index))) entries.push(join(path, index))
  } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) entries.push(path)
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`
const rows = await Promise.all(
  entries.map(async (entry) => {
    const result = await build({
      entryPoints: [entry],
      bundle: true,
      minify: true,
      write: false,
      format: 'esm',
      platform: 'browser',
      jsx: 'automatic',
      packages: 'external',
      logLevel: 'silent',
    })
    const code = result.outputFiles[0].contents
    return { file: relative(uiDir, entry), min: code.byteLength, gzip: gzipSync(code).byteLength }
  }),
)
rows.sort((a, b) => b.gzip - a.gzip)

const table = [
  '| Component file | Minified | Gzip |',
  '| --- | ---: | ---: |',
  ...rows.map((row) => `| ${row.file} | ${kb(row.min)} | ${kb(row.gzip)} |`),
].join('\n')
const text = `## Component sizes\n\nEach file bundled on its own with the local files it imports, without React or other npm packages.\n\n${table}\n`
console.log(text)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text)
