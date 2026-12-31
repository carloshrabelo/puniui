import { tokens } from './tokens.ts'

// Styles for Storybook's own UI, which has no Tailwind.
export const managerCss = `
  /* The theme's 3D border on the search field. Storybook draws its border, and its focus ring, as a shadow. */
  .search-field { --line: ${tokens.light.border}; }
  html:has(.mode-swap[data-mode='dark']) .search-field { --line: ${tokens.dark.border}; }
  .search-field:not(:focus-within) { box-shadow: inset 0 0 0 2px var(--line), inset 0 -4px 0 var(--line); }

  /* The sun and moon of the mode button turn into each other, with the same motion as the Swap component. */
  .mode-swap { display: inline-grid; place-items: center; }
  .mode-swap > svg { grid-area: 1 / 1; transition: opacity 300ms ease-out, rotate 300ms ease-out, scale 300ms ease-out; }
  .mode-swap[data-mode='dark'] > svg:first-child { opacity: 0; rotate: 90deg; scale: 0.5; }
  .mode-swap[data-mode='light'] > svg:last-child { opacity: 0; rotate: -90deg; scale: 0.5; }
  @media (prefers-reduced-motion: reduce) { .mode-swap > svg { transition: none; } }

  /* The new mode grows in a circle over the old one (see mode-reveal.ts). */
  html.mode-reveal::view-transition-old(root) { animation: none; }
  html.mode-reveal::view-transition-new(root) { animation: mode-reveal 450ms ease-out; }
  @keyframes mode-reveal {
    from { clip-path: circle(0 at var(--reveal-x) var(--reveal-y)); }
    to { clip-path: circle(var(--reveal-radius) at var(--reveal-x) var(--reveal-y)); }
  }
`
