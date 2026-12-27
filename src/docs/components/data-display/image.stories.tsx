import type { Meta, StoryObj } from '@storybook/react-vite'
import { Image, ImagePreviewGroup } from '../../../components/ui/image'
import { photo, photoAlts } from '../../_shared/photos'

const meta = {
  title: 'Components/Data display/Image',
  component: Image,
  subcomponents: { ImagePreviewGroup },
  tags: ['beta'],
  args: { src: photo(0), alt: photoAlts[0], className: 'w-72 max-w-full aspect-[4/3]', preview: true, placeholder: true },
  argTypes: {
    preview: { control: 'boolean' },
    placeholder: { control: 'boolean' },
  },
} satisfies Meta<typeof Image>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

export const Group: Story = {
  name: 'Preview group',
  render: () => (
    <ImagePreviewGroup>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Image key={i} src={photo(i, 240, 180)} preview={{ src: photo(i, 1200, 900) }} alt={photoAlts[i]} className="w-36 aspect-[4/3]" />
        ))}
      </div>
    </ImagePreviewGroup>
  ),
}

export const Fallback: Story = {
  name: 'Fallback and placeholder',
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Image
        src="/missing-photo.jpg"
        fallback={photo(4, 240, 180)}
        alt="A photo that failed, with a fallback"
        className="w-36 aspect-[4/3]"
      />
      <Image src="/missing-photo.jpg" alt="A photo that failed, without a fallback" className="w-36 aspect-[4/3]" />
      <Image src={photo(5, 240, 180)} alt="No preview" preview={false} className="w-36 aspect-[4/3]" />
    </div>
  ),
}
