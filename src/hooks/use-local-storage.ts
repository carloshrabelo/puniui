import { type SetStateAction, useCallback, useMemo, useSyncExternalStore } from 'react'

export type UseLocalStorageOptions<T> = {
  /** Turns the value into the stored text. Default: `JSON.stringify`. */
  serialize?: (value: T) => string
  /** Reads the stored text back. Default: `JSON.parse`. A value that fails to parse counts as missing. */
  deserialize?: (text: string) => T
}

// Changes made in this tab: the `storage` event only reaches the other tabs.
const localListeners = new Set<() => void>()
const notify = () => {
  for (const listener of localListeners) listener()
}

function subscribe(onChange: () => void) {
  localListeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    localListeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null // Storage can be blocked (private mode, permissions).
  }
}

/**
 * A value kept in `localStorage` under `key`. It stays in sync across components and browser tabs. Returns
 * `[value, setValue, remove]`. On the server, and before hydration, it is `defaultValue`.
 */
export function useLocalStorage<T>(key: string, defaultValue: T, options: UseLocalStorageOptions<T> = {}) {
  const { serialize = JSON.stringify, deserialize = JSON.parse as (text: string) => T } = options
  // The raw text is the snapshot: a string compares by value, so re-renders only happen on real changes.
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  )

  const value = useMemo(() => {
    if (raw === null) return defaultValue
    try {
      return deserialize(raw)
    } catch {
      return defaultValue
    }
    // `defaultValue` and `deserialize` are usually inline; the stored text is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw])

  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      const previous = (() => {
        const text = readRaw(key)
        if (text === null) return defaultValue
        try {
          return deserialize(text)
        } catch {
          return defaultValue
        }
      })()
      const resolved = typeof next === 'function' ? (next as (previous: T) => T)(previous) : next
      try {
        window.localStorage.setItem(key, serialize(resolved))
      } catch {
        // Full or blocked storage: the value cannot be kept.
      }
      notify()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )

  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Blocked storage.
    }
    notify()
  }, [key])

  return [value, setValue, remove] as const
}
