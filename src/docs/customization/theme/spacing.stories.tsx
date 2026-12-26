import type { Meta, StoryObj } from '@storybook/react-vite'

const steps = [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16] as const
// Full class names, so Tailwind generates them.
const widths: Record<(typeof steps)[number], string> = {
  0.5: 'w-0.5',
  1: 'w-1',
  1.5: 'w-1.5',
  2: 'w-2',
  3: 'w-3',
  4: 'w-4',
  6: 'w-6',
  8: 'w-8',
  12: 'w-12',
  16: 'w-16',
}

const meta = {
  title: 'Customization/Theme/Spacing',
  tags: ['beta'],
  parameters: { controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Scale: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {steps.map((step) => (
        <div key={step} className="grid grid-cols-[3rem_5rem_1fr] items-center gap-3 text-sm">
          <code>{step}</code>
          <span className="text-muted-foreground">{step * 4}px</span>
          <div className={`h-4 rounded bg-primary ${widths[step]}`} />
        </div>
      ))}
    </div>
  ),
}
