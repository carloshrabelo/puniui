import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import { Moon, Sun } from '@phosphor-icons/react'
import { createElement, useEffect } from 'react'
import { Button } from 'storybook/internal/components'
import { DOCS_RENDERED, STORY_RENDERED } from 'storybook/internal/core-events'
import { addons, types, useGlobals, useStorybookApi } from 'storybook/manager-api'
import { NEW_TAG, PAGE_STATUSES, isPageStatus, statusTagStyle } from '../src/docs/_shared/status'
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
        createElement(
          'span',
          { style: { display: 'flex', flexShrink: 0, gap: 4 } },
          item.tags?.includes(NEW_TAG) && createElement('span', { style: statusTagStyle(NEW_TAG, 'small') }, 'New'),
          createElement('span', { style: statusTagStyle(status, 'small') }, PAGE_STATUSES[status].label),
        ),
      )
    },
  },
})

// Opens the sections and folders of the sidebar on load, and leaves the components closed (the one being viewed opens
// by itself). Storybook can only expand everything, so this presses the caret of each closed folder once the sidebar is
// mounted, again for the folders that appear inside, a few frames at a time. Folders closed afterwards stay closed.
addons.register('puniui/expand-sidebar', (api) => {
  let started = false
  const openFolders = (rounds = 0) => {
    const closed = document.querySelectorAll<HTMLElement>('.sidebar-item[data-nodetype="group"][aria-expanded="false"]')
    closed.forEach((item) => item.querySelector<HTMLButtonElement>('button')?.click())
    if (closed.length > 0 && rounds < 20) requestAnimationFrame(() => openFolders(rounds + 1))
  }
  const start = () => {
    if (started) return
    started = true
    requestAnimationFrame(() => openFolders())
  }
  api.on(DOCS_RENDERED, start)
  api.on(STORY_RENDERED, start)
})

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
    createElement(mode === 'dark' ? Moon : Sun, { size: 16, weight: 'bold', 'aria-hidden': true }),
  )
}

addons.register('puniui/mode', () => {
  addons.add('puniui/mode-toggle', { type: types.TOOL, title: 'Light or dark mode', render: ModeToggle })
})
