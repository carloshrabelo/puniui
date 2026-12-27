import { RedoIcon, UndoIcon } from '../../icons'
import type { RichTextPlugin } from '../types'

/** Undo and Redo buttons. The shortcuts (Mod+Z, Mod+Shift+Z, Mod+Y) work without this plugin. */
export function historyPlugin({ undoLabel = 'Undo', redoLabel = 'Redo' } = {}): RichTextPlugin {
  return {
    name: 'history',
    toolbar: [
      {
        key: 'undo',
        label: undoLabel,
        icon: <UndoIcon />,
        shortcut: 'Mod+Z',
        run: (editor) => editor.undo(),
        disabled: (editor) => !editor.canUndo(),
      },
      {
        key: 'redo',
        label: redoLabel,
        icon: <RedoIcon />,
        shortcut: 'Mod+Shift+Z',
        run: (editor) => editor.redo(),
        disabled: (editor) => !editor.canRedo(),
      },
    ],
  }
}
