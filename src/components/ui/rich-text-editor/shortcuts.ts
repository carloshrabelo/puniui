// Key combinations written as "Mod+Shift+X": Mod is ⌘ on Apple devices and Ctrl elsewhere.

const isApple = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

type KeyLike = { key: string; code?: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }

/** Whether the key event is the combination. Letters match by key or by physical key, so Shift and layouts do not matter. */
export function matchesShortcut(event: KeyLike, shortcut: string): boolean {
  const parts = shortcut.split('+').map((part) => part.trim().toLowerCase())
  const key = parts[parts.length - 1]
  const has = (name: string) => parts.includes(name)
  const apple = isApple()
  const mod = has('mod')
  const wantMeta = has('meta') || (mod && apple)
  const wantCtrl = has('ctrl') || (mod && !apple)
  if (event.metaKey !== wantMeta || event.ctrlKey !== wantCtrl || event.altKey !== has('alt') || event.shiftKey !== has('shift'))
    return false
  if (event.key.toLowerCase() === key) return true
  if (key.length !== 1) return false
  if (/[a-z]/.test(key)) return event.code === `Key${key.toUpperCase()}`
  return /\d/.test(key) && event.code === `Digit${key}`
}

/** How the combination is shown: "⌘B" on Apple devices, "Ctrl+B" elsewhere. */
export function shortcutText(shortcut: string): string {
  const apple = isApple()
  const names: Record<string, string> = apple
    ? { mod: '⌘', meta: '⌘', ctrl: '⌃', alt: '⌥', shift: '⇧' }
    : { mod: 'Ctrl', meta: 'Win', ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift' }
  const parts = shortcut.split('+').map((part) => names[part.trim().toLowerCase()] ?? part.trim().toUpperCase())
  return parts.join(apple ? '' : '+')
}

/** The combination for `aria-keyshortcuts`: "Control+B", or "Meta+B" on Apple devices. */
export const ariaKeyShortcuts = (shortcut: string) =>
  shortcut
    .split('+')
    .map((part) => {
      const name = part.trim().toLowerCase()
      if (name === 'mod') return isApple() ? 'Meta' : 'Control'
      if (name === 'ctrl') return 'Control'
      return name.length === 1 ? name.toUpperCase() : name[0].toUpperCase() + name.slice(1)
    })
    .join('+')
