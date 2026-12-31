import { tokens } from './tokens.ts'

// Styles for Storybook's own UI, which has no Tailwind.
export const managerCss = `
  html { --line: ${tokens.light.border}; --focus: ${tokens.light.ring}; --surface: ${tokens.light.popover}; --ink: ${tokens.light.foreground}; }
  html:has(.mode-swap[data-mode='dark']) { --line: ${tokens.dark.border}; --focus: ${tokens.dark.ring}; --surface: ${tokens.dark.popover}; --ink: ${tokens.dark.foreground}; }

  /* The theme's 3D border on the search field. Storybook draws its border, and its focus ring, as a shadow. */
  .search-field:not(:focus-within) { box-shadow: inset 0 0 0 2px var(--line), inset 0 -4px 0 var(--line); }

  /* The sun and moon of the mode button turn into each other, with the same motion as the Swap component. */
  .mode-swap { display: inline-grid; place-items: center; }
  .mode-swap > svg { grid-area: 1 / 1; transition: opacity 300ms ease-out, rotate 300ms ease-out, scale 300ms ease-out; }
  .mode-swap[data-mode='dark'] > svg:first-child { opacity: 0; rotate: 90deg; scale: 0.5; }
  .mode-swap[data-mode='light'] > svg:last-child { opacity: 0; rotate: -90deg; scale: 0.5; }
  @media (prefers-reduced-motion: reduce) { .mode-swap > svg { transition: none; } }

  /* The background of the examples (see background-tool.ts), in the look of the ColorPicker component. */
  .background-panel {
    display: grid; gap: 12px; padding: 12px; border: 2px solid var(--line); border-bottom-width: 4px; border-radius: 16px;
    background: var(--surface); color: var(--ink); box-shadow: 0 4px 12px rgb(0 0 0 / 0.12);
  }
  .background-swatches { display: grid; grid-template-columns: repeat(8, 28px); gap: 6px; }
  .background-swatches button { height: 28px; padding: 0; border: 2px solid var(--line); border-radius: 10px; cursor: pointer; }
  .background-panel :is(button, input):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
  .background-swatches button[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--focus); }
  .background-custom { display: flex; align-items: center; gap: 8px; }
  .background-custom input { box-sizing: border-box; height: 36px; border: 2px solid var(--line); border-radius: 12px; background: none; color: inherit; }
  .background-custom input[type='color'] { flex: none; width: 44px; padding: 3px; cursor: pointer; }
  .background-custom input[type='color']::-webkit-color-swatch-wrapper { padding: 0; }
  .background-custom input[type='color']::-webkit-color-swatch { border: 0; border-radius: 7px; }
  .background-custom input[type='text'] { flex: 1; min-width: 0; padding: 0 10px; font: 600 13px ui-monospace, monospace; }

  /* The new mode grows in a circle over the old one (see mode-reveal.ts). */
  html.mode-reveal::view-transition-old(root) { animation: none; }
  html.mode-reveal::view-transition-new(root) { animation: mode-reveal 450ms ease-out; }
  @keyframes mode-reveal {
    from { clip-path: circle(0 at var(--reveal-x) var(--reveal-y)); }
    to { clip-path: circle(var(--reveal-radius) at var(--reveal-x) var(--reveal-y)); }
  }
`
