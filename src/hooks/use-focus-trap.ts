import { type RefObject, useEffect } from 'react'

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])'

/** The elements inside `container` that Tab can reach, in order. */
export function focusableIn(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => !element.closest('[inert]') && element.getClientRects().length > 0,
  )
}

export type UseFocusTrapOptions = {
  /** Moves the focus inside on start: to this element, or else to the first focusable one, or the container. */
  initialFocus?: RefObject<HTMLElement | null>
  /** Gives the focus back to the element that had it when the trap ends. Default: true. */
  returnFocus?: boolean
}

/**
 * Keeps Tab and Shift+Tab inside `ref` while `active`, for a custom overlay that is not a native `<dialog>` (PuniUI's
 * Dialog, Drawer and Modal already trap the focus). It does not close anything on Esc; handle that yourself.
 */
export function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  active = true,
  { initialFocus, returnFocus = true }: UseFocusTrapOptions = {},
) {
  useEffect(() => {
    const container = ref.current
    if (!active || !container) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (!container.contains(document.activeElement)) {
      const target = initialFocus?.current ?? focusableIn(container)[0] ?? container
      if (target === container && !container.hasAttribute('tabindex')) container.tabIndex = -1
      target.focus()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const items = focusableIn(container)
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const current = document.activeElement
      if (event.shiftKey && (current === first || !container.contains(current))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (current === last || !container.contains(current))) {
        event.preventDefault()
        first.focus()
      }
    }
    // A click or script that moves the focus outside brings it back in.
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !container.contains(event.target)) (focusableIn(container)[0] ?? container).focus()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      if (returnFocus && previous?.isConnected) previous.focus()
    }
  }, [ref, active, initialFocus, returnFocus])
}
