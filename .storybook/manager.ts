import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import { createElement, useEffect } from 'react'
import { Button } from 'storybook/internal/components'
import { DOCS_RENDERED, STORIES_EXPAND_ALL, STORY_RENDERED } from 'storybook/internal/core-events'
import { addons, types, useGlobals, useStorybookApi } from 'storybook/manager-api'
import { PAGE_STATUSES, isPageStatus, statusTagStyle } from '../src/docs/status'
import { STORAGE_KEY, initialMode, themes } from './theme'

addons.setConfig({
  theme: themes[initialMode()],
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

// Sun and moon, drawn like the PuniUI icons (24px grid, round caps).
const svg = (children: ReturnType<typeof createElement>[]) =>
  createElement(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      'aria-hidden': true,
    },
    ...children,
  )
const sun = () =>
  svg([
    createElement('circle', { key: 'c', cx: 12, cy: 12, r: 4 }),
    createElement('path', {
      key: 'r',
      d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    }),
  ])
const moon = () => svg([createElement('path', { key: 'm', d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z' })])

// One button in the toolbar switches everything: Storybook's UI, the docs pages and the components.
function ModeToggle() {
  const api = useStorybookApi()
  const [globals, updateGlobals] = useGlobals()
  const mode = globals.theme === 'dark' ? 'dark' : 'light'

  useEffect(() => {
    api.setOptions({ theme: themes[mode] })
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // Storage can be blocked; the mode then lasts for this visit only.
    }
  }, [api, mode])

  const next = mode === 'dark' ? 'light' : 'dark'
  return createElement(
    Button,
    { variant: 'ghost', padding: 'small', ariaLabel: `Switch to ${next} mode`, onClick: () => updateGlobals({ theme: next }) },
    mode === 'dark' ? moon() : sun(),
  )
}

addons.register('puniui/mode', () => {
  addons.add('puniui/mode-toggle', { type: types.TOOL, title: 'Light or dark mode', render: ModeToggle })
})
