import type { Meta, StoryObj } from '@storybook/react-vite'
import { ClockIcon, UserIcon } from '../../../components/ui/icons'
import { formatPrice, Tag, TagGroup } from '../../../components/ui/tag'

const meta = {
  title: 'Components/Data display/Tag',
  component: Tag,
  subcomponents: { TagGroup },
  tags: ['beta'],
  args: { value: '€5', label: 'members' },
} satisfies Meta<typeof Tag>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {}

const eur = (amount: number) => formatPrice(amount, { currency: 'EUR', locale: 'en-IE' })

export const Overview: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TagGroup label="Prices">
        <Tag value={eur(5)} label="members" />
        <Tag value={eur(8)} label="non-members" />
        <Tag value={eur(0)} />
      </TagGroup>
      <TagGroup extras="cash only">
        <TagGroup joined>
          <Tag value={eur(8)} />
          <Tag label="drink included" />
        </TagGroup>
        <Tag value={eur(3)} label="students" />
      </TagGroup>
      <TagGroup>
        <Tag value={eur(5)} uncertain="price not confirmed" />
        <Tag value={eur(12.5)} label="with the class" icon={<UserIcon />} />
        <Tag value="90 min" label="duration" icon={<ClockIcon />} />
      </TagGroup>
      <TagGroup>
        <Tag value={eur(5)} label="members" color="primary" />
        <Tag value={eur(8)} label="at the door" />
      </TagGroup>
      <TagGroup>
        <Tag value={eur(5)} label="members" layout="stacked" />
        <Tag value={eur(8)} label="at the door" layout="stacked" />
      </TagGroup>
      <TagGroup joined dashed>
        <Tag label="See description" />
        <Tag label="Ask the organizer" />
      </TagGroup>
      <TagGroup size="small">
        <Tag size="small" value={eur(5)} label="members" />
        <Tag size="small" value={eur(3)} label="students" />
      </TagGroup>
    </div>
  ),
}
