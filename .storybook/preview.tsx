import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './preview.css'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import { Link } from '../src/components/ui/link'
import type { Preview } from '@storybook/react-vite'
import { PencilSimpleIcon } from '@phosphor-icons/react'
import { type PropsWithChildren, useEffect, useState } from 'react'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import { mdxComponents } from '../src/docs/_shared/mdx-components'
import { type DocsPage, PageNav } from '../src/docs/_shared/PageNav'
import { backgroundOf } from './backgrounds'
import { type Mode, initialMode, themes } from './theme'

const REPOSITORY = 'https://github.com/carloshrabelo/puniui/blob/main/'

// The vision filter of the Accessibility addon is on the <body>, which leaves out what the browser draws above the page
// (dialogs, sheets, toasts, tooltips). They take the same filter in preview.css.
new MutationObserver(() => {
  document.documentElement.style.setProperty('--vision-filter', document.body.style.filter || 'none')
}).observe(document.body, { attributeFilter: ['style'] })

type IndexEntry = DocsPage & { type: string; importPath: string }

// The current docs page, where its source lives (e.g. "src/docs/components/inputs/button.mdx") and every page in the
// order of the sidebar. Storybook keeps them in its index, which the docs context does not expose, so it is read from
// the preview.
function currentPage() {
  const id = new URLSearchParams(window.location.search).get('id') ?? ''
  const preview = (
    window as unknown as {
      __STORYBOOK_PREVIEW__?: { storyStoreValue?: { storyIndex?: { entries: Record<string, IndexEntry> } } }
    }
  ).__STORYBOOK_PREVIEW__
  const entries = preview?.storyStoreValue?.storyIndex?.entries ?? {}
  return {
    id,
    source: entries[id]?.importPath.replace(/^\.\//, ''),
    pages: Object.values(entries).filter((entry) => entry.type === 'docs'),
  }
}

// The docs page follows the toolbar's mode too: its Storybook blocks get the matching theme, and the page itself the
// `dark` class, so the PuniUI parts of the page (headers, tags, examples) switch with it.
function ThemedDocsContainer({ context, children }: PropsWithChildren<DocsContainerProps>) {
  const [mode, setMode] = useState<Mode>(() => {
    const globals = (context as unknown as { store?: { userGlobals?: { globals?: { theme?: string } } } }).store?.userGlobals?.globals
    return globals?.theme === 'dark' ? 'dark' : globals?.theme === 'light' ? 'light' : initialMode()
  })
  useEffect(() => {
    const onGlobals = ({ globals }: { globals: { theme?: string } }) => setMode(globals.theme === 'dark' ? 'dark' : 'light')
    context.channel.on(GLOBALS_UPDATED, onGlobals)
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals)
  }, [context.channel])
  // Pages without stories have no decorator, so the page's own class is set here too.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }, [mode])
  // The background of a story seen on its own is on the page (see the decorator).
  useEffect(() => {
    document.body.style.background = ''
  }, [])

  const { id, source, pages } = currentPage()
  return (
    <DocsContainer context={context} theme={themes[mode]}>
      {children}
      <PageNav pages={pages} current={id} />
      {source && (
        <p className="mt-12 border-t-2 border-border pt-4 text-sm">
          <Link href={REPOSITORY + source} external underline="hover" className="sb-unstyled gap-1.5">
            <PencilSimpleIcon weight="bold" aria-hidden="true" className="size-4" />
            Edit this page on GitHub
          </Link>
        </p>
      )}
    </DocsContainer>
  )
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour mode of the components',
      // Set by the sun and moon button in the toolbar (see manager.ts).
    },
    background: { description: 'Background of the examples: a colour of the theme or a hex (see background-tool.ts)' },
  },
  initialGlobals: { theme: initialMode(), background: '' },
  parameters: {
    // No options: hides Storybook's own list, which the button of background-tool.ts replaces, and keeps its grid button.
    backgrounds: { options: {} },
    docs: {
      container: ThemedDocsContainer,
      components: mdxComponents,
      // "On this page": the page's sections, next to the content on wide screens.
      toc: { title: 'On this page', headingSelector: 'h2, h3', ignoreSelector: '.docs-story h2, .docs-story h3' },
    },
  },
  decorators: [
    // Each story renders inside its own themed surface; the whole page gets the mode too, for the docs around it.
    (Story, { globals, viewMode }) => {
      const background = backgroundOf(globals.background)
      if (viewMode === 'story') document.body.style.background = background ?? ''
      document.documentElement.classList.toggle('dark', globals.theme === 'dark')
      return (
        <div
          className={`${globals.theme === 'dark' ? 'dark' : ''} rounded-xl bg-background p-6 font-sans font-semibold text-foreground`}
          style={{ background }}
        >
          <Story />
        </div>
      )
    },
  ],
}

export default preview
