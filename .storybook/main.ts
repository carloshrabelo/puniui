import type { StorybookConfig } from '@storybook/react-vite'
import { navigationOrder } from './navigation.ts'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  storySorts: [{ order: navigationOrder }],
}

export default config
