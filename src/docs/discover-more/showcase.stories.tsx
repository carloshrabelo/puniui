import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gallery as GalleryApp } from '../_shared/gallery'

const meta = {
  title: 'Discover more/Showcase',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Gallery: Story = {
  // Starts in the toolbar's mode; the window's own switch changes only the gallery.
  render: (_, { globals }) => <GalleryApp key={globals.theme} initialMode={globals.theme === 'dark' ? 'dark' : 'light'} />,
}
