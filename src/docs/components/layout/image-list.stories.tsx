import type { Meta, StoryObj } from '@storybook/react-vite'
import { Image } from '../../../components/ui/image'
import { ImageList, ImageListItem, ImageListItemBar } from '../../../components/ui/image-list'
import { photo, photoAlts } from '../../_shared/photos'
import { events, Picture } from '../../_shared/placeholder'

const HeartIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
)

const meta = {
  title: 'Components/Layout/Image List',
  component: ImageList,
  subcomponents: { ImageListItem, ImageListItemBar },
  tags: ['beta'],
  args: { variant: 'standard', cols: 3, gap: 1, rowHeight: 120 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['standard', 'quilted', 'masonry'] },
    cols: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
    gap: { control: 'inline-radio', options: [0, 1, 2, 3, 4] },
  },
  render: (args) => (
    <ImageList {...args} className="max-w-lg">
      {events.map((event, index) => (
        <ImageListItem key={event}>
          <Picture label={event} index={index} />
        </ImageListItem>
      ))}
    </ImageList>
  ),
} satisfies Meta<typeof ImageList>

export default meta
type Story = StoryObj<typeof meta>

export const Standard: Story = {}

const quilted = [{ rows: 2, cols: 2 }, {}, {}, { cols: 2 }, { cols: 2 }, { rows: 2, cols: 2 }, {}, {}] as const

export const Quilted: Story = {
  render: () => (
    <ImageList variant="quilted" cols={4} rowHeight={90} className="max-w-lg">
      {quilted.map((size, index) => (
        <ImageListItem key={index} {...size}>
          <Picture label={events[index]} index={index} />
        </ImageListItem>
      ))}
    </ImageList>
  ),
}

export const MasonryVariant: Story = {
  name: 'Masonry',
  render: () => (
    <ImageList variant="masonry" cols={3} gap={2} className="max-w-lg">
      {events.map((event, index) => (
        <ImageListItem key={event}>
          <Picture label={event} index={index} height={[120, 180, 90, 150, 200, 110][index % 6]} />
        </ImageListItem>
      ))}
    </ImageList>
  ),
}

export const WithTitles: Story = {
  name: 'Titles',
  render: () => (
    <div className="flex flex-col gap-6">
      <ImageList cols={3} gap={2} rowHeight={150} className="max-w-lg">
        {events.slice(0, 3).map((event, index) => (
          <ImageListItem key={event}>
            <Picture label={event} index={index} />
            <ImageListItemBar
              title={event}
              subtitle="Lisbon"
              actionIcon={
                <button type="button" aria-label={`Save ${event}`} className="cursor-pointer rounded-lg p-1 text-white hover:bg-white/20">
                  <HeartIcon />
                </button>
              }
            />
          </ImageListItem>
        ))}
      </ImageList>
      <ImageList cols={3} gap={2} rowHeight={180} className="max-w-lg">
        {events.slice(3, 6).map((event, index) => (
          <ImageListItem key={event} className="flex flex-col">
            <div className="min-h-0 flex-1 overflow-hidden rounded-xl">
              <Picture label={event} index={index + 3} />
            </div>
            <ImageListItemBar title={event} subtitle="Porto" position="below" />
          </ImageListItem>
        ))}
      </ImageList>
    </div>
  ),
}

export const Preview: Story = {
  render: () => (
    <ImageList cols={3} rowHeight={120} gap={2} preview className="max-w-xl">
      {photoAlts.map((alt, i) => (
        <ImageListItem key={alt}>
          <Image src={photo(i, 400, 300)} preview={{ src: photo(i, 1200, 900) }} alt={alt} />
        </ImageListItem>
      ))}
    </ImageList>
  ),
}
