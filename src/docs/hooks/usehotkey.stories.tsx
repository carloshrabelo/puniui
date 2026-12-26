import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { formatHotkey, useHotkey } from '../../hooks/use-hotkey'

function Demo() {
  const [log, setLog] = useState<string[]>([])
  const add = (text: string) => setLog((list) => [text, ...list].slice(0, 4))
  useHotkey('mod+k', () => add('Search opened'))
  useHotkey('shift+?', () => add('Shortcuts help'))
  useHotkey(['j', 'arrowdown'], () => add('Next event'))
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-sm">
        <li>
          <kbd className="rounded-md border-2 border-b-4 px-1.5 font-mono">{formatHotkey('mod+k')}</kbd> Search
        </li>
        <li>
          <kbd className="rounded-md border-2 border-b-4 px-1.5 font-mono">{formatHotkey('shift+?')}</kbd> Help
        </li>
        <li>
          <kbd className="rounded-md border-2 border-b-4 px-1.5 font-mono">J</kbd> Next
        </li>
      </ul>
      <ol data-testid="log" className="m-0 min-h-24 pl-5 text-sm">
        {log.map((entry, index) => (
          <li key={index}>{entry}</li>
        ))}
      </ol>
    </div>
  )
}

const meta = {
  title: 'Hooks/useHotkey',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
