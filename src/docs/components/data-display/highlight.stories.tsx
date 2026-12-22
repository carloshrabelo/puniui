import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Highlight } from '../../../components/ui/highlight'

const meta = {
  title: 'Components/Data display/Highlight',
  component: Highlight,
  tags: ['beta'],
  args: { text: 'Bachata and Salsa night at the Miradouro', query: 'bachata' },
} satisfies Meta<typeof Highlight>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

const titles = ['Bachata and Salsa night at the Miradouro', 'Forró at the Rigueira bar', 'Kizomba social: São João edition']

export const Search: Story = {
  render: function Render() {
    const [query, setQuery] = useState('forro rigeira')
    return (
      <div className="flex max-w-md flex-col gap-3">
        <input
          aria-label="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 rounded-lg border border-border bg-card px-3 focus-visible:outline-2 focus-visible:outline-ring"
        />
        <ul className="m-0 list-none space-y-1 p-0">
          {titles.map((title) => (
            <li key={title}>
              <Highlight text={title} query={query} />
            </li>
          ))}
        </ul>
      </div>
    )
  },
}
