import { createElement } from 'react'
import { DOCS_RENDERED, STORIES_EXPAND_ALL, STORY_RENDERED } from 'storybook/internal/core-events'
import { addons } from 'storybook/manager-api'
import { PAGE_STATUSES, isPageStatus, statusTagStyle } from '../src/docs/status'
import theme from './theme'

addons.setConfig({
  theme,
  sidebar: {
    // Shows each page's status tag next to its name in the sidebar.
    renderLabel: (item) => {
      // Pages without stories are docs entries; pages with stories are component entries (their "Docs" child is skipped).
      const isPage = (item.type === 'docs' && !item.tags?.includes('attached-mdx')) || item.type === 'component'
      const status = isPage ? item.tags?.find(isPageStatus) : undefined
      if (!status) return item.name

      return createElement(
        'span',
        { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, width: '100%' } },
        createElement('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, item.name),
        createElement('span', { style: statusTagStyle(status, 'small') }, PAGE_STATUSES[status].label),
      )
    },
  },
})

// Opens every sidebar group on load. Storybook has no option for this, so it sends the same event as the "expand all"
// shortcut once the first page has rendered (by then the sidebar is mounted). Groups closed afterwards stay closed.
addons.register('puniui/expand-sidebar', (api) => {
  let expanded = false
  const expandOnce = () => {
    if (expanded) return
    expanded = true
    api.emit(STORIES_EXPAND_ALL)
  }
  api.on(DOCS_RENDERED, expandOnce)
  api.on(STORY_RENDERED, expandOnce)
})
