import type { Meta, StoryObj } from '@storybook/react-vite'
import { AspectRatio } from '../../../components/ui/aspect-ratio'
import { photo, photoAlts } from '../data-display/photos'

const meta = {
  title: 'Components/Layout/Aspect Ratio',
  component: AspectRatio,
  tags: ['beta'],
  args: { ratio: 16 / 9 },
  argTypes: { ratio: { control: { type: 'number', step: 0.05 } } },
} satisfies Meta<typeof AspectRatio>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <div className="max-w-md">
      <AspectRatio {...args} className="rounded-2xl">
        <img src={photo(0, 1600, 900)} alt={photoAlts[0]} />
      </AspectRatio>
    </div>
  ),
}

export const Ratios: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-3 items-start gap-4">
      {[
        { ratio: 1, label: '1 : 1' },
        { ratio: 4 / 3, label: '4 : 3' },
        { ratio: 3 / 4, label: '3 : 4' },
      ].map(({ ratio, label }, index) => (
        <figure key={label} className="m-0 flex flex-col gap-2">
          <AspectRatio ratio={ratio} className="rounded-2xl">
            <img src={photo(index + 1)} alt={photoAlts[index + 1]} />
          </AspectRatio>
          <figcaption className="text-center text-sm text-muted-foreground">{label}</figcaption>
        </figure>
      ))}
    </div>
  ),
}

export const Content: Story = {
  name: 'Other content',
  render: () => (
    <div className="max-w-sm">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted">
        <p className="m-0 text-sm text-muted-foreground">The map loads here</p>
      </AspectRatio>
    </div>
  ),
}
