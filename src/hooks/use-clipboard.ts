import { useCallback, useEffect, useRef, useState } from 'react'

export type UseClipboardOptions = {
  /** How long `copied` stays `true` after a copy, in ms. Default: 2000. */
  timeout?: number
}

/**
 * Copies text with the Clipboard API. `copied` is `true` for `timeout` ms after a copy, to show "Copied"; `error` is
 * set when the browser refuses (no permission, or not a secure page).
 */
export function useClipboard({ timeout = 2000 }: UseClipboardOptions = {}) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      clearTimeout(timer.current)
      try {
        if (!navigator.clipboard) throw new Error('The clipboard is not available on this page.')
        await navigator.clipboard.writeText(text)
        setError(null)
        setCopied(true)
        timer.current = setTimeout(() => setCopied(false), timeout)
        return true
      } catch (reason) {
        setCopied(false)
        setError(reason instanceof Error ? reason : new Error(String(reason)))
        return false
      }
    },
    [timeout],
  )

  const reset = useCallback(() => {
    clearTimeout(timer.current)
    setCopied(false)
    setError(null)
  }, [])

  return { copy, copied, error, reset }
}
