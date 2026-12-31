import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../../../components/ui/avatar'
import { Button, IconButton } from '../../../components/ui/button'
import { Card, CardActionArea, CardActions, CardHeader, CardMedia } from '../../../components/ui/card'
import { Chip } from '../../../components/ui/chip'
import { StarIcon } from '../../../components/ui/icons'
import { Picture } from '../../_shared/placeholder'

const MoreIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
    <circle cx="5" cy="12" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="19" cy="12" r="2" />
  </svg>
)

const meta = {
  title: 'Components/Surfaces/Card',
  component: Card,
  subcomponents: { CardHeader, CardMedia, CardActions, CardActionArea },
  tags: ['beta'],
  args: { variant: 'card', selected: false, disablePadding: false, as: 'article' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['card', 'outlined', 'filled', 'panel'] },
    selected: { control: 'boolean' },
    as: { control: 'select', options: ['article', 'section', 'aside', 'div', 'form', 'li'] },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Basic: Story = {
  render: (args) => (
    <Card {...args} className="flex max-w-sm flex-col gap-3">
      <h3 className="m-0 text-xl font-semibold">Salsa social night</h3>
      <p className="m-0 text-sm text-muted-foreground">Friday, 21:00 · Lisbon</p>
      <div className="flex flex-wrap gap-2">
        <Chip colorClassName="bg-red-700 text-white">Salsa</Chip>
        <Chip>Free</Chip>
      </div>
    </Card>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      {(
        [
          ['card', 'The default: a thicker bottom border.'],
          ['outlined', 'A flat border, for dense lists.'],
          ['filled', 'No border, on the muted background.'],
          ['panel', 'A soft shadow, for floating surfaces.'],
        ] as const
      ).map(([variant, text]) => (
        <Card key={variant} variant={variant} className="flex flex-col gap-1">
          <h3 className="m-0 text-lg font-semibold">{variant}</h3>
          <p className="m-0 text-sm text-muted-foreground">{text}</p>
        </Card>
      ))}
    </div>
  ),
}

export const HeaderAndActions: Story = {
  name: 'Header and actions',
  render: () => {
    const [saved, setSaved] = useState(false)
    return (
      <Card as="article" className="flex max-w-sm flex-col gap-3">
        <CardHeader
          avatar={<Avatar name="Ana Lima" />}
          title="Bachata workshop"
          subheader="Saturday, 15:00 · Rigueira Bar"
          action={<IconButton variant="ghost" label="More options" icon={<MoreIcon />} />}
        />
        <p className="m-0 text-sm">Two hours on turns and body movement, for dancers who already know the basic step.</p>
        <CardActions>
          <Button size="small">Going</Button>
          <Button size="small" variant="ghost" onClick={() => setSaved(!saved)} aria-pressed={saved}>
            {saved ? 'Saved' : 'Save'}
          </Button>
        </CardActions>
      </Card>
    )
  },
}

export const Media: Story = {
  render: () => (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <Card as="article" className="flex flex-col gap-3">
        <CardMedia className="h-36">
          <Picture label="Dancers at the Miradouro" index={0} />
        </CardMedia>
        <CardHeader title="Salsa at the Miradouro" subheader="Sunday, 18:00" />
      </Card>
      <Card as="article" variant="outlined" className="flex flex-col gap-3">
        <CardHeader title="Kizomba social" subheader="Friday, 23:00" />
        <CardMedia className="h-36">
          <Picture label="A couple dancing kizomba" index={1} />
        </CardMedia>
      </Card>
    </div>
  ),
}

export const Clickable: Story = {
  render: () => {
    const [opened, setOpened] = useState('nothing yet')
    const [starred, setStarred] = useState(false)
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <Card as="article" className="flex flex-col gap-3">
          <CardMedia className="h-32">
            <Picture label="People dancing forró in a park" index={2} />
          </CardMedia>
          <CardHeader
            title={<CardActionArea onClick={() => setOpened('Forró at the park')}>Forró at the park</CardActionArea>}
            subheader="Saturday, 17:00 · Jardim da Estrela"
            action={
              <IconButton
                variant="ghost"
                label={starred ? 'Remove from favourites' : 'Add to favourites'}
                aria-pressed={starred}
                color={starred ? 'warning' : undefined}
                icon={<StarIcon className="size-5" />}
                onClick={() => setStarred(!starred)}
              />
            }
          />
        </Card>
        <Card as="article" variant="filled">
          <h3 className="m-0 text-lg font-semibold">
            <CardActionArea href="#zouk">Zouk intensive</CardActionArea>
          </h3>
          <p className="m-0 text-sm text-muted-foreground">A link card: the whole card goes to the event.</p>
        </Card>
        <p className="m-0 text-sm text-muted-foreground">Opened: {opened}</p>
      </div>
    )
  },
}

export const Selected: Story = {
  render: () => {
    const [selected, setSelected] = useState('Miradouro')
    return (
      <div className="flex max-w-sm flex-col gap-3">
        {['Miradouro', 'Rigueira Bar', 'Casa Independente'].map((venue) => (
          <Card key={venue} variant="outlined" selected={selected === venue}>
            <h3 className="m-0 text-base font-semibold">
              <CardActionArea aria-current={selected === venue || undefined} onClick={() => setSelected(venue)}>
                {venue}
              </CardActionArea>
            </h3>
            <p className="m-0 text-sm text-muted-foreground">Lisbon</p>
          </Card>
        ))}
      </div>
    )
  },
}

export const Panel: Story = {
  render: () => (
    <Card variant="panel" className="flex max-w-xs flex-col gap-3">
      <h3 className="m-0 text-lg font-semibold">Filters</h3>
      <p className="m-0 text-sm text-muted-foreground">Panels float over the content, so they keep a soft shadow.</p>
      <Button>Show events</Button>
    </Card>
  ),
}

export const NoPadding: Story = {
  name: 'Without padding',
  render: () => (
    <Card disablePadding className="max-w-sm">
      <ul className="m-0 list-none divide-y-2 divide-border p-0 text-sm">
        {['Salsa social night', 'Bachata class', 'Kizomba by the river'].map((event) => (
          <li key={event} className="px-4 py-3 font-semibold">
            {event}
          </li>
        ))}
      </ul>
    </Card>
  ),
}
