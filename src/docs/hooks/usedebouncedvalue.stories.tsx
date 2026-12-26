import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TextField } from '../../components/ui/text-field'
import { useDebouncedCallback } from '../../hooks/use-debounced-callback'
import { useDebouncedValue } from '../../hooks/use-debounced-value'

const venues = ['Miradouro', 'Rigueira Bar', 'Casa Independente', 'Lux Frágil', 'B.Leza', 'Musicbox', 'Damas', 'Village Underground']

function Demo() {
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, 400)
  const [saves, setSaves] = useState<string[]>([])
  const save = useDebouncedCallback((text: string) => setSaves((list) => [text, ...list].slice(0, 3)), 800)
  const results = venues.filter((venue) => venue.toLowerCase().includes(debounced.trim().toLowerCase()))
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <TextField
          label="Search venues"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          helperText={`Searching for "${debounced}"`}
        />
        <ul className="mt-3 mb-0 pl-5 text-sm" aria-live="polite">
          {results.map((venue) => (
            <li key={venue}>{venue}</li>
          ))}
        </ul>
      </div>
      <div>
        <TextField
          label="Notes"
          multiline
          rows={3}
          onChange={(event) => save(event.target.value)}
          helperText="Saved 0.8 s after you stop typing."
        />
        <ol className="mt-3 mb-0 pl-5 text-sm" data-testid="saves">
          {saves.map((text, index) => (
            <li key={index}>Saved "{text}"</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

const meta = {
  title: 'Hooks/useDebouncedValue',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Live: Story = { render: () => <Demo /> }
