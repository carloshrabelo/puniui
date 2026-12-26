import type { StorybookConfig } from '@storybook/react-vite'
import remarkGfm from 'remark-gfm'
import { navigationOrder } from './navigation.ts'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      // GitHub-flavoured Markdown in the MDX pages: tables, strikethrough, task lists.
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
  ],
  framework: '@storybook/react-vite',
  storySorts: [{ order: navigationOrder }],
  tags: {
    // HIDE_TODO=true hides the pages that are still To Do from the sidebar.
    todo: { hideFromSidebar: process.env.HIDE_TODO === 'true' },
  },
}

export default config
