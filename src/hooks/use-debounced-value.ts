import { useEffect, useState } from 'react'

/** `value`, but only once it has stopped changing for `delay` ms, e.g. a search query typed in a field. */
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
