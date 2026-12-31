import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, IconButton } from '../../../components/ui/button'
import { Card, CardHeader, CardMedia } from '../../../components/ui/card'
import { XIcon } from '../../../components/ui/icons'
import { Masonry } from '../../../components/ui/masonry'
import { photo, photoAlts } from '../../_shared/photos'

const heights = [150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80]

const meta = {
  title: 'Components/Layout/Masonry',
  component: Masonry,
  tags: ['beta'],
  args: { columns: 4, spacing: 4 },
  argTypes: { spacing: { control: 'inline-radio', options: [0, 1, 2, 3, 4, 6] } },
} satisfies Meta<typeof Masonry>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <Masonry {...args}>
      {heights.map((height, index) =>
        index === 4 ? (
          <Card key={index} className="flex flex-col gap-3">
            <CardMedia src={photo(3, 523, 349)} alt={photoAlts[3]} />
            <CardHeader title="I'm special" subheader="Let's go dancing" />
          </Card>
        ) : (
          <Card key={index} className="p-3 text-sm" style={{ height }}>
            {index + 1}
          </Card>
        ),
      )}
    </Masonry>
  ),
}

export const Responsive: Story = {
  name: 'Per breakpoint',
  args: { columns: { base: 1, sm: 2, md: 3, lg: 4 } },
  render: (args) => (
    <Masonry {...args}>
      {[120, 55, 85, 160, 95, 140, 75, 110, 65, 130, 90, 145, 55, 100, 80].map((height, index) => (
        <Card key={index} className="p-3 text-sm" style={{ height }}>
          {index + 1}
        </Card>
      ))}
    </Masonry>
  ),
}

const photoHeights = [349, 784, 349, 654, 392, 697, 349, 523, 784, 418, 654, 349, 697, 392, 523, 654]

export const Pictures: Story = {
  render: (args) => (
    <Masonry {...args}>
      {photoHeights.map((height, index) => (
        <img
          key={index}
          src={photo(index, 523, height)}
          alt={photoAlts[index % photoAlts.length]}
          className="block h-auto w-full rounded-xl"
        />
      ))}
    </Masonry>
  ),
}

function DynamicMasonry() {
  const [items, setItems] = useState(() => heights.map((height, index) => ({ id: index + 1, height })))
  const add = () => setItems((current) => [...current, { id: (current.at(-1)?.id ?? 0) + 1, height: Math.floor(Math.random() * 100) + 50 }])
  return (
    <div className="flex flex-col gap-4">
      <Masonry columns={4} spacing={4}>
        {items.map(({ id, height }) => (
          <Card key={id} className="p-3 text-sm" style={{ height }}>
            {id}
            <IconButton
              label={`Remove ${id}`}
              icon={<XIcon className="size-4" />}
              size="small"
              className="absolute top-1 right-1"
              onClick={() => setItems((current) => current.filter((item) => item.id !== id))}
            />
          </Card>
        ))}
      </Masonry>
      <Button variant="secondary" fullWidth onClick={add}>
        Add item
      </Button>
    </div>
  )
}

/** Items can come and go: the columns balance again by themselves. */
export const Dynamic: Story = { render: () => <DynamicMasonry /> }
