import { useCallback, useSyncExternalStore } from 'react'

/** Whether the media query matches now. Updates when it changes. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

/** Tailwind's `xl` breakpoint (1280px). */
export const XL_QUERY = '(min-width: 80rem)'
