import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import './preview.css'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import type { Preview } from '@storybook/react-vite'
import { type PropsWithChildren, useEffect, useState } from 'react'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'
import { type Mode, initialMode, themes } from './theme'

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
  return (
    <DocsContainer context={context} theme={themes[mode]}>
      {children}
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
    docs: { container: ThemedDocsContainer },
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
