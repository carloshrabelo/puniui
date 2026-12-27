import type { KnipConfig } from 'knip'

// The components, hooks and helpers are copied into other projects, so every export there is public API: knip only
// checks the docs, the Storybook setup, the scripts and the tests, and the dependencies.
// What knip needs from an MDX page: its import lines (outside code samples), and the members read from a namespace
// import (`<Source code={snippets.viteConfig} />`).
function importsOfMdx(text: string) {
  const source = text.replace(/^```[\s\S]*?^```/gm, '')
  const imports = [...source.matchAll(/^import [^\n]*$/gm)].map(([line]) => line)
  const members = [...source.matchAll(/^import \* as (\w+) /gm)].flatMap(([, name]) =>
    [...source.matchAll(new RegExp(`\\b${name}\\.(\\w+)`, 'g'))].map(([use]) => `${use}`),
  )
  return [...imports, ...members].join('\n')
}

const config: KnipConfig = {
  entry: ['src/docs/**/*.{mdx,stories.tsx}', 'scripts/*.ts', 'tests/**/*.ts', 'src/**/*.test.{ts,tsx}'],
  project: ['src/**/*.{ts,tsx,mdx,css}', '.storybook/**/*.css', '.storybook/**/*.{ts,tsx}', 'scripts/**/*.ts', 'tests/**/*.ts'],
  ignore: ['src/components/ui/**', 'src/hooks/**', 'src/lib/**'],
  // @commitlint/types only types commitlint.config.js, through a JSDoc comment.
  ignoreDependencies: ['@commitlint/types'],
  ignoreExportsUsedInFile: true,
  compilers: {
    mdx: importsOfMdx,
    css: (text: string) => [...text.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map(([, path]) => `import '${path}'`).join('\n'),
  },
}

export default config
