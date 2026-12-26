import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from '../../../components/ui/link'

const meta = {
  title: 'Components/Navigation/Link',
  component: Link,
  tags: ['beta'],
  args: { href: '#agenda', children: 'See the agenda', color: 'primary', underline: 'always', external: false },
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'inherit', 'muted'] },
    underline: { control: 'inline-radio', options: ['always', 'hover', 'none'] },
    render: { control: false },
  },
} satisfies Meta<typeof Link>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const InText: Story = {
  name: 'In a sentence',
  render: () => (
    <p className="m-0 max-w-md text-sm">
      The social starts at 21h at <Link href="#venue">Armazém 16</Link>. Classes before it are listed on the{' '}
      <Link href="#classes" color="inherit">
        classes page
      </Link>
      .
    </p>
  ),
}

export const Underline: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-sm">
      <Link href="#a">Always underlined (default)</Link>
      <Link href="#b" underline="hover">
        Underlined on hover
      </Link>
      <Link href="#c" underline="none">
        Never underlined
      </Link>
    </div>
  ),
}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-sm">
      <Link href="#a">Primary (default)</Link>
      <Link href="#b" color="muted" underline="hover">
        Muted, for secondary links
      </Link>
      <span className="text-destructive-ink">
        <Link href="#c" color="inherit">
          Inherit: takes the colour of its text
        </Link>
      </span>
    </div>
  ),
}

export const External: Story = {
  args: { href: 'https://example.com', external: true, children: 'Organizer website' },
}
