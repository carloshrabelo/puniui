import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './preview.css'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import type { Preview } from '@storybook/react-vite'
import { PencilSimpleIcon } from '@phosphor-icons/react'
import { type PropsWithChildren, useEffect, useState } from 'react'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import { type Mode, initialMode, themes } from './theme'

const REPOSITORY = 'https://github.com/carloshrabelo/puniui/blob/main/'

// Where the current docs page's source lives, e.g. "src/docs/components/inputs/button.mdx". Storybook keeps it in its
// index, which the docs context does not expose, so it is read from the preview.
function currentSourcePath() {
  const id = new URLSearchParams(window.location.search).get('id')
  const preview = (
    window as unknown as {
      __STORYBOOK_PREVIEW__?: { storyStoreValue?: { storyIndex?: { entries: Record<string, { importPath: string }> } } }
    }
  ).__STORYBOOK_PREVIEW__
  const path = id ? preview?.storyStoreValue?.storyIndex?.entries[id]?.importPath : undefined
  return path?.replace(/^\.\//, '')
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

  const source = currentSourcePath()
  return (
    <DocsContainer context={context} theme={themes[mode]}>
      {children}
      {source && (
        <p className="mt-12 border-t-2 border-border pt-4 text-sm">
          <a
            href={REPOSITORY + source}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-primary-ink no-underline hover:underline"
          >
            <PencilSimpleIcon weight="bold" aria-hidden="true" className="size-4" />
            Edit this page on GitHub
          </a>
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
  },
  initialGlobals: { theme: initialMode() },
  parameters: {
    docs: {
      container: ThemedDocsContainer,
      // "On this page": the page's sections, next to the content on wide screens.
      toc: { title: 'On this page', headingSelector: 'h2, h3', ignoreSelector: '.docs-story h2, .docs-story h3' },
    },
  },
  decorators: [
    // Each story renders inside its own themed surface; the whole page gets the mode too, for the docs around it.
    (Story, { globals }) => {
      document.documentElement.classList.toggle('dark', globals.theme === 'dark')
      return (
        <div className={`${globals.theme === 'dark' ? 'dark' : ''} rounded-xl bg-background p-6 font-sans font-semibold text-foreground`}>
          <Story />
        </div>
      )
    },
  ],
}

export default preview
