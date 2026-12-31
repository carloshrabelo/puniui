/** Suggested backgrounds for the examples: colours of theme.css, so they follow the light and dark mode. */
export const suggestions = {
  background: 'Page',
  card: 'Card',
  neutral: 'Neutral',
  primary: 'Primary',
  success: 'Success',
  info: 'Info',
  warning: 'Warning',
  destructive: 'Destructive',
}

/** `#rrggbb` from what was typed (`#` optional, short form too), or undefined when it is not a colour. */
export function toHex(text: unknown) {
  const hex = String(text).trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${hex.replace(/./g, '$&$&')}`
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : undefined
}

/** The CSS colour of the toolbar's `background` global: the name of a suggestion or a hex colour. */
export function backgroundOf(value: unknown) {
  return typeof value === 'string' && Object.hasOwn(suggestions, value) ? `var(--${value})` : toHex(value)
}
