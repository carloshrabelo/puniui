import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Integrations/Tailwind CSS',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

// Written in full so Tailwind generates every class.
const swatches = [
  ['bg-primary', 'bg-primary'],
  ['bg-primary-shadow', 'bg-primary-shadow'],
  ['bg-secondary', 'bg-secondary'],
  ['bg-muted', 'bg-muted'],
  ['bg-accent', 'bg-accent'],
  ['bg-neutral', 'bg-neutral'],
  ['bg-success', 'bg-success'],
  ['bg-warning', 'bg-warning'],
  ['bg-info', 'bg-info'],
  ['bg-destructive', 'bg-destructive'],
  ['bg-badge', 'bg-badge'],
  ['bg-card', 'bg-card'],
] as const

export const Utilities: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      {swatches.map(([name, className]) => (
        <div key={name} className="flex flex-col gap-1">
          <div className={`h-12 rounded-xl border-2 border-border ${className}`} />
          <code className="text-xs">{name}</code>
        </div>
      ))}
    </div>
  ),
}
