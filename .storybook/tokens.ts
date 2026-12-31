import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The colours of src/styles/theme.css for Storybook's own UI, which does not load that file. main.ts reads them when
// Storybook starts or builds and puts them on its pages, where theme.ts picks them up.
const css = readFileSync(join(import.meta.dirname, '../src/styles/theme.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

function colours(selector: string) {
  const block = css.match(new RegExp(`^${selector} \\{([^}]*)\\}`, 'm'))?.[1]
  if (block === undefined) throw new Error(`theme.css has no "${selector}" block`)
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#\w+);/g)].map(([, name, value]) => [name, value]))
}

const light = colours(':root')
export const tokens = { light, dark: { ...light, ...colours('.dark') } }
export const tokensScript = `<script>window.PUNI_TOKENS = ${JSON.stringify(tokens)}</script>`
