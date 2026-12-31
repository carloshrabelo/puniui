import type { StorybookConfig } from '@storybook/react-vite'
import remarkGfm from 'remark-gfm'
import { managerCss } from './manager-css.ts'
import { navigationOrder } from './navigation.ts'
import { phosphorIconsCss } from './phosphor-icons.ts'
import { rehypeDocsElements } from './rehype-docs-elements.ts'
import { tokensScript } from './tokens.ts'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      // GitHub-flavoured Markdown in the MDX pages: tables, strikethrough, task lists.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeDocsElements] } } },
    },
    // The Accessibility panel (axe) and the vision filter in the toolbar.
    '@storybook/addon-a11y',
  ],
  framework: '@storybook/react-vite',
  // The logo and the favicons (Storybook picks up public/favicon.svg as its tab icon).
  staticDirs: ['../public'],
  managerHead: (head) => `${head}
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png" />
    <link rel="apple-touch-icon" href="./apple-touch-icon.png" />
    <style>${phosphorIconsCss}${managerCss}</style>
    ${tokensScript}`,
  previewHead: (head) => `${head}${tokensScript}`,
  storySorts: [{ order: navigationOrder }],
  tags: {
    // HIDE_TODO=true hides the pages that are still To Do from the sidebar.
    todo: { hideFromSidebar: process.env.HIDE_TODO === 'true' },
  },
}

export default config
