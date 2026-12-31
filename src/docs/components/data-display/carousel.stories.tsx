import type { Meta, StoryObj } from '@storybook/react-vite'
import { Carousel } from '../../../components/ui/carousel'
import { photo, photoAlts } from '../../_shared/photos'

const slides = [0, 1, 2, 3, 4].map((i) => (
  <figure key={i} className="relative m-0 h-56 sm:h-72">
    <img src={photo(i, 960, 540)} alt={photoAlts[i]} className="block size-full object-cover" />
    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pt-8 pb-3 text-sm font-bold text-white">
      {photoAlts[i]}
    </figcaption>
  </figure>
))

const meta = {
  title: 'Components/Data display/Carousel',
  component: Carousel,
  tags: ['beta'],
  args: { label: 'Featured events', children: slides, loop: true, arrows: true, dots: true, autoplay: false },
  argTypes: {
    autoplay: { control: 'boolean' },
    children: { control: false },
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Autoplay: Story = { args: { autoplay: 4000, label: 'Photos from last weekend' } }

export const Thumbnails: Story = {
  args: {
    label: 'Photos of the venue',
    thumbnails: [0, 1, 2, 3, 4].map((i) => <img key={i} src={photo(i, 160, 112)} alt="" />),
  },
}

export const Cards: Story = {
  name: 'Any content',
  args: {
    loop: false,
    label: 'Tips for beginners',
    children: [
      ['Wear comfortable shoes', 'A smooth sole turns better than rubber.'],
      ['Come early', 'The beginner class starts an hour before the social.'],
      ['Ask anyone', 'Asking for a dance is normal, and so is saying no thanks.'],
    ].map(([title, text]) => (
      <div key={title} className="flex h-40 flex-col justify-center gap-1 rounded-2xl border-2 border-b-4 border-border bg-card px-16 py-6">
        <h3 className="m-0 text-lg font-semibold">{title}</h3>
        <p className="m-0 text-sm text-muted-foreground">{text}</p>
      </div>
    )),
  },
}
