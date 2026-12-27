import {
  ArrowsIn,
  ArrowsOut,
  BookmarkSimple,
  BoundingBox,
  CaretRight,
  FileText,
  FolderSimple,
  Funnel,
  GearSix,
  GridFour,
  Image,
  MagnifyingGlass,
  SquaresFour,
  X,
} from '@phosphor-icons/react/ssr'
import { type ComponentType, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// Storybook has no option to change its own icons, so this swaps them in CSS: each matched <svg> hides its drawing and
// shows the Phosphor icon as a mask filled with the current text colour. It runs when Storybook builds its page.
type Icon = ComponentType<{ weight?: 'bold'; size?: number }>

const rules: [selector: string, icon: Icon][] = [
  // Sidebar: the type of each entry, and the caret that opens a group.
  // The type icons carry a `type` attribute, in the sidebar and in the search results alike.
  ['svg[type="group"], .sidebar-item[data-nodetype="group"] svg[width="14"]', FolderSimple],
  ['svg[type="component"], .sidebar-item[data-nodetype="component"] svg[width="14"]', SquaresFour],
  ['svg[type="document"], .sidebar-item[data-nodetype="document"] svg[width="14"]', FileText],
  ['svg[type="story"], .sidebar-item[data-nodetype="story"] svg[width="14"]', BookmarkSimple],
  ['.sidebar-item svg[width="8"]', CaretRight],
  // Search field and the buttons around the sidebar and the preview.
  // Only the magnifier at the start of the field: the clear and filter buttons inside it have their own icons.
  ['.search-field svg[width="14"]:not(button svg)', MagnifyingGlass],
  ['button[aria-label="Clear search"] svg', X],
  ['button[aria-label="Settings"] svg', GearSix],
  ['button[aria-label="Tag filters"] svg', Funnel],
  ['button[aria-label="Grid visibility"] svg', GridFour],
  ['button[aria-label="Preview background"] svg', Image],
  ['button[aria-label="Outline tool"] svg', BoundingBox],
  ['button[aria-label="Enter full screen"] svg', ArrowsOut],
  ['button[aria-label="Exit full screen"] svg', ArrowsIn],
]

const dataUri = (icon: Icon) =>
  `url("data:image/svg+xml,${encodeURIComponent(renderToStaticMarkup(createElement(icon, { weight: 'bold', size: 256 })))}")`

export const phosphorIconsCss = rules
  .map(
    ([selector, icon]) =>
      `${selector} { background-color: currentColor; mask: ${dataUri(icon)} center / contain no-repeat; }\n${selector
        .split(', ')
        .map((part) => `${part} > *`)
        .join(', ')} { display: none; }`,
  )
  .join('\n')
