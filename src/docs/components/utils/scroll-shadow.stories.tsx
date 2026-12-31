import type { Meta, StoryObj } from '@storybook/react-vite'
import { Chip } from '../../../components/ui/chip'
import { ScrollShadow } from '../../../components/ui/scroll-shadow'

const meta = {
  title: 'Components/Utils/Scroll Shadow',
  component: ScrollShadow,
  tags: ['beta', 'new'],
  args: {
    orientation: 'vertical',
    size: 40,
    label: 'House rules',
    className: 'h-40 max-w-sm',
    children: (
      <ol className="m-0 flex flex-col list-decimal gap-3 pl-5 text-sm">
        {[
          'Ask before you dance, and take a no with a smile.',
          'Lead and follow are open to everyone.',
          'Keep drinks off the dance floor.',
          'Dance in line on a crowded floor.',
          'No lifts or drops in the social.',
          'Filming is fine; ask before you post.',
          'If something feels wrong, talk to the staff at the door.',
        ].map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    ),
  },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, children: { control: false } },
} satisfies Meta<typeof ScrollShadow>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    label: 'Dance styles',
    className: 'max-w-sm',
    children: (
      <div className="flex w-max gap-2 py-1">
        {['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Merengue', 'Cha-cha', 'Forró', 'Tango'].map((style) => (
          <Chip key={style}>{style}</Chip>
        ))}
      </div>
    ),
  },
}
