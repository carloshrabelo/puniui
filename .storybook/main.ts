import type { StorybookConfig } from '@storybook/react-vite'
import { navigationOrder } from './navigation.ts'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  storySorts: [{ order: navigationOrder }],
  tags: {
    // HIDE_TODO=true hides the pages that are still To Do from the sidebar.
    todo: { hideFromSidebar: process.env.HIDE_TODO === 'true' },
  },
}

export default config
