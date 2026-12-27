import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gallery as GalleryApp } from '../_shared/gallery'
import { PhoneAgenda } from '../_shared/showcase/agenda'
import { BookingCheckout as BookingCheckoutApp } from '../_shared/showcase/checkout'
import { SignInOnboarding } from '../_shared/showcase/sign-in'
import { TeacherProfile as TeacherProfileApp } from '../_shared/showcase/teacher'

const meta = {
  title: 'Project/Showcase',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Gallery: Story = {
  // Starts in the toolbar's mode; the window's own switch changes only the gallery.
  render: (_, { globals }) => <GalleryApp key={globals.theme} initialMode={globals.theme === 'dark' ? 'dark' : 'light'} />,
}

export const EventAgenda: Story = {
  name: 'Event agenda',
  // On a phone the sample is the app, so it runs edge to edge; from `sm` up it keeps its phone frame.
  parameters: { layout: 'fullscreen' },
  render: () => <PhoneAgenda />,
}

export const BookingCheckout: Story = {
  name: 'Booking checkout',
  render: () => <BookingCheckoutApp />,
}

export const TeacherProfile: Story = {
  name: 'Teacher profile',
  render: () => <TeacherProfileApp />,
}

export const SignIn: Story = {
  name: 'Sign in and onboarding',
  render: () => <SignInOnboarding />,
}
