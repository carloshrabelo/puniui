import type { Meta, StoryObj } from '@storybook/react-vite'
import { VisuallyHidden } from '../../../components/ui/visually-hidden'

const meta = {
  title: 'Components/Utils/Visually Hidden',
  component: VisuallyHidden,
  tags: ['beta'],
  args: { children: 'Read by screen readers only', focusable: false },
} satisfies Meta<typeof VisuallyHidden>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: () => (
    <p className="m-0">
      Salsa night, €5
      <VisuallyHidden> for members, €8 at the door</VisuallyHidden>
      <span aria-hidden="true"> · members</span>
    </p>
  ),
}

export const LinkContext: Story = {
  name: 'Context for a link',
  render: () => (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {['Salsa night', 'Bachata workshop'].map((event) => (
        <li key={event} className="flex items-center justify-between gap-4 rounded-xl border-2 border-border bg-card px-4 py-3">
          <span className="font-bold">{event}</span>
          <a href={`#${event}`} className="text-sm">
            Read more<VisuallyHidden> about {event}</VisuallyHidden>
          </a>
        </li>
      ))}
    </ul>
  ),
}

export const SkipLink: Story = {
  name: 'Skip link',
  render: () => (
    <div className="relative">
      <VisuallyHidden as="a" href="#event-content" focusable>
        Skip to content
      </VisuallyHidden>
      <nav aria-label="Main" className="flex gap-4 rounded-xl border-2 border-border bg-card px-4 py-3 text-sm">
        <a href="#agenda">Agenda</a>
        <a href="#venues">Venues</a>
        <a href="#community">Community</a>
      </nav>
      <main id="event-content" tabIndex={-1} className="mt-4 outline-none">
        <p className="m-0">Press Tab in this example: the skip link appears first and jumps past the menu.</p>
      </main>
    </div>
  ),
}
