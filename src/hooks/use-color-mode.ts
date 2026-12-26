import { useCallback, useEffect } from 'react'
import { useLocalStorage } from './use-local-storage'
import { useMediaQuery } from './use-media-query'

export type ColorMode = 'light' | 'dark'
export type ColorModePreference = ColorMode | 'system'

export type UseColorModeOptions = {
  /** Where the choice is kept in `localStorage`. Default: `'puniui-color-mode'`. */
  storageKey?: string
  /** The element that gets the `dark` class. Default: `<html>`, which is what theme.css expects. */
  target?: () => HTMLElement | null
}

const isPreference = (value: unknown): value is ColorModePreference => value === 'light' || value === 'dark' || value === 'system'

/**
 * Light or dark mode for the whole page: puts theme.css's `dark` class on `<html>` and keeps the choice. The
 * preference can be `'system'` (the default), which follows the operating system and changes with it.
 */
export function useColorMode({ storageKey = 'puniui-color-mode', target }: UseColorModeOptions = {}) {
  const [stored, setStored] = useLocalStorage<ColorModePreference>(storageKey, 'system', {
    serialize: (value) => value,
    deserialize: (text) => (isPreference(text) ? text : 'system'),
  })
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const mode: ColorMode = stored === 'system' ? (systemDark ? 'dark' : 'light') : stored

  useEffect(() => {
    const element = target ? target() : document.documentElement
    element?.classList.toggle('dark', mode === 'dark')
  }, [mode, target])

  const setPreference = useCallback((next: ColorModePreference) => setStored(next), [setStored])
  const toggle = useCallback(() => setStored(mode === 'dark' ? 'light' : 'dark'), [mode, setStored])

  return { mode, preference: stored, setPreference, toggle }
}
