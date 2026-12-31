import type { Meta, StoryObj } from '@storybook/react-vite'
import { Diff } from '../../../components/ui/diff'
import { photo } from '../../_shared/photos'

const meta = {
  title: 'Components/Data display/Diff',
  component: Diff,
  tags: ['beta', 'new'],
  args: {
    label: 'Compare before and after',
    before: <img src={photo(0, 1280, 720)} alt="Dancer, in black and white" className="saturate-0" />,
    after: <img src={photo(0, 1280, 720)} alt="Dancer, in full colour" />,
    beforeLabel: 'Before',
    afterLabel: 'After',
    className: 'aspect-video max-w-xl',
  },
  argTypes: { before: { control: false }, after: { control: false } },
} satisfies Meta<typeof Diff>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const AnyContent: Story = {
  name: 'Any content',
  args: {
    label: 'Compare the light and dark poster',
    before: <div className="flex size-full items-center justify-center bg-white text-4xl font-extrabold text-black">Salsa night</div>,
    after: <div className="flex size-full items-center justify-center bg-black text-4xl font-extrabold text-white">Salsa night</div>,
    beforeLabel: undefined,
    afterLabel: undefined,
    className: 'h-48 max-w-xl',
  },
}
