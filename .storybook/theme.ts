import { create } from 'storybook/theming'

// Storybook's UI does not load theme.css, so the PuniUI tokens are repeated here as plain colours (keep them in sync).
export type Mode = 'light' | 'dark'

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
  colorPrimary: '#6d3fd9',
}

export const themes: Record<Mode, ReturnType<typeof create>> = {
  light: create({
    ...shared,
    base: 'light',
    brandTitle: brand('#6d3fd9'),
    colorSecondary: '#6d3fd9',
    appBg: '#f7f7f7',
    appContentBg: '#ffffff',
    appPreviewBg: '#ffffff',
    appHoverBg: '#efe9fc',
    appBorderColor: '#e5e5e5',
    textColor: '#4b4b4b',
    textMutedColor: '#6f6f6f',
    textInverseColor: '#ffffff',
    barBg: '#ffffff',
    barTextColor: '#6f6f6f',
    barHoverColor: '#6d3fd9',
    barSelectedColor: '#6d3fd9',
    buttonBg: '#ffffff',
    buttonBorder: '#e5e5e5',
    booleanBg: '#f7f7f7',
    booleanSelectedBg: '#ffffff',
    inputBg: '#ffffff',
    inputBorder: '#e5e5e5',
    inputTextColor: '#4b4b4b',
  }),
  dark: create({
    ...shared,
    base: 'dark',
    brandTitle: brand('#c98af5'),
    // The selected sidebar row: white text needs the deep purple, not the lilac used for text.
    colorSecondary: '#6d3fd9',
    appBg: '#131f24',
    appContentBg: '#131f24',
    appPreviewBg: '#202f36',
    appHoverBg: '#2a2346',
    appBorderColor: '#37464f',
    textColor: '#f1f7fb',
    textMutedColor: '#9db3bf',
    textInverseColor: '#131f24',
    barBg: '#1a2a31',
    barTextColor: '#9db3bf',
    barHoverColor: '#c98af5',
    barSelectedColor: '#c98af5',
    buttonBg: '#202f36',
    buttonBorder: '#37464f',
    booleanBg: '#131f24',
    booleanSelectedBg: '#37464f',
    inputBg: '#202f36',
    inputBorder: '#37464f',
    inputTextColor: '#f1f7fb',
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
