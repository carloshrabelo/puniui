import { create } from 'storybook/theming'

export type Mode = 'light' | 'dark'

// The colours of theme.css, put on the page by main.ts (see tokens.ts).
export const tokens = (globalThis as unknown as { PUNI_TOKENS: Record<Mode, Record<string, string>> }).PUNI_TOKENS
const { light, dark } = tokens

const fontBase = '"Nunito Variable", "Nunito", ui-rounded, system-ui, sans-serif'
const fontCode = 'ui-monospace, "SF Mono", Menlo, monospace'

const brand = (accent: string) =>
  `<span style="display: inline-flex; align-items: center; gap: 10px"><img src="./logo.svg" alt="" width="32" height="32" /><span style="font-family: 'Fredoka Variable', 'Fredoka', ui-rounded, sans-serif; font-size: 22px; font-weight: 600; letter-spacing: -0.01em">Puni<span style="color: ${accent}">UI</span></span></span>`

const shared = {
  brandUrl: './',
  brandTarget: '_self',
  fontBase,
  fontCode,
  appBorderRadius: 16,
  inputBorderRadius: 12,
  colorPrimary: light.primary,
}

export const themes: Record<Mode, ReturnType<typeof create>> = {
  light: create({
    ...shared,
    base: 'light',
    brandTitle: brand(light['primary-ink']),
    colorSecondary: light.primary,
    appBg: light.background,
    appContentBg: light.card,
    appPreviewBg: light.card,
    // A tint of the primary, which has no token.
    appHoverBg: '#efe9fc',
    appBorderColor: light.border,
    textColor: light.foreground,
    textMutedColor: light['muted-foreground'],
    textInverseColor: light['primary-foreground'],
    barBg: light.card,
    barTextColor: light['muted-foreground'],
    barHoverColor: light['primary-ink'],
    barSelectedColor: light['primary-ink'],
    buttonBg: light.card,
    buttonBorder: light.border,
    booleanBg: light.background,
    booleanSelectedBg: light.card,
    inputBg: light.card,
    inputBorder: light.border,
    inputTextColor: light.foreground,
  }),
  dark: create({
    ...shared,
    base: 'dark',
    brandTitle: brand(dark['primary-ink']),
    // The selected sidebar row: white text needs the deep purple, not the lilac used for text.
    colorSecondary: dark.primary,
    appBg: dark.background,
    appContentBg: dark.background,
    appPreviewBg: dark.card,
    appHoverBg: '#2a2346',
    appBorderColor: dark.border,
    textColor: dark.foreground,
    textMutedColor: dark['muted-foreground'],
    textInverseColor: dark.background,
    barBg: dark.muted,
    barTextColor: dark['muted-foreground'],
    barHoverColor: dark['primary-ink'],
    barSelectedColor: dark['primary-ink'],
    buttonBg: dark.card,
    buttonBorder: dark.border,
    booleanBg: dark.background,
    booleanSelectedBg: dark.border,
    inputBg: dark.card,
    inputBorder: dark.border,
    inputTextColor: dark.foreground,
  }),
}

/** The mode last chosen in the toolbar, or the system's. Storybook's UI and the preview share it (same origin). */
export const STORAGE_KEY = 'puniui-mode'

export function initialMode(): Mode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage can be blocked; fall back to the system setting.
  }
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
