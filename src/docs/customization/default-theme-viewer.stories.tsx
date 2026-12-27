import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TextField } from '../../components/ui/text-field'
import { Swatch } from '../_shared/swatch'
import { tokens } from '../_shared/theme-tokens'

/** Every token of theme.css with its light and dark value, read from the file. */
function ThemeViewer() {
  const [query, setQuery] = useState('')
  const shown = tokens.filter((t) => t.name.includes(query.trim().toLowerCase()))
  return (
    <div className="flex flex-col gap-4">
      <TextField label="Filter tokens" placeholder="primary, ink, warning…" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="overflow-x-auto rounded-2xl border-2 border-b-4 bg-card">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Theme tokens</caption>
          <thead>
            <tr className="border-b-2 text-xs tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3">
                Variable
              </th>
              <th scope="col" className="px-4 py-3">
                Light
              </th>
              <th scope="col" className="px-4 py-3">
                Dark
              </th>
              <th scope="col" className="px-4 py-3">
                Tailwind
              </th>
              <th scope="col" className="px-4 py-3">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((t) => (
              <tr key={t.name} className="border-b last:border-b-0">
                <th scope="row" className="px-4 py-2 font-mono text-xs font-bold whitespace-nowrap">
                  --{t.name}
                  {!t.shadcn && (
                    <span className="ml-2 rounded-md bg-neutral px-1.5 py-0.5 font-sans text-[10px] text-neutral-foreground">PuniUI</span>
                  )}
                </th>
                <td className="px-4 py-2">
                  <Swatch value={t.light} />
                </td>
                <td className="px-4 py-2">
                  <Swatch value={t.dark} />
                </td>
                <td className="px-4 py-2 font-mono text-xs">{t.utility ? `bg-${t.utility}` : '—'}</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{t.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="m-0 p-4 text-sm text-muted-foreground">No token matches “{query}”.</p>}
      </div>
    </div>
  )
}

const meta = {
  title: 'Customization/Default theme viewer',
  component: ThemeViewer,
  tags: ['beta'],
} satisfies Meta<typeof ThemeViewer>

export default meta
type Story = StoryObj<typeof meta>

export const Viewer: Story = {}
