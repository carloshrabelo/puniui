import { useCallback, useMemo } from 'react'
import { useControllableState } from './use-controllable-state'

export type UseDisclosureOptions = {
  /** Controlled open state. */
  open?: boolean
  /** Open state when uncontrolled. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Open and close state for a dialog, drawer, menu or popover, with stable `onOpen`, `onClose` and `onToggle`.
 * Controlled or not, like the PuniUI inputs.
 */
export function useDisclosure({ open, defaultOpen = false, onOpenChange }: UseDisclosureOptions = {}) {
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
  const onOpen = useCallback(() => setOpen(true), [setOpen])
  const onClose = useCallback(() => setOpen(false), [setOpen])
  const onToggle = useCallback(() => setOpen((previous) => !previous), [setOpen])
  return useMemo(() => ({ open: isOpen, onOpen, onClose, onToggle, setOpen }), [isOpen, onOpen, onClose, onToggle, setOpen])
}
