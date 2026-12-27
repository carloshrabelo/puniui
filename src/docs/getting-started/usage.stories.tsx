import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../../components/ui/avatar'
import { Badge } from '../../components/ui/badge'
import { Button, IconButton } from '../../components/ui/button'
import { Card, CardActions, CardHeader } from '../../components/ui/card'
import { Chip } from '../../components/ui/chip'
import { StarIcon } from '../../components/ui/icons'

const meta = {
  title: 'Getting started/Usage',
  tags: ['beta'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const QuickStart: Story = {
  name: 'Quick start',
  render: () => (
    <Card className="flex max-w-sm flex-col gap-3">
      <h3 className="m-0 text-xl font-semibold">Salsa social night</h3>
      <Button>Going</Button>
    </Card>
  ),
}

export const Composition: Story = {
  render: () => {
    const [going, setGoing] = useState(false)
    const [starred, setStarred] = useState(false)
    return (
      <Card as="article" className="flex max-w-sm flex-col gap-3">
        <CardHeader
          avatar={
            <Badge content={going ? 24 : 23} color="primary">
              <Avatar name="Ana Lima" />
            </Badge>
          }
          title="Bachata workshop"
          subheader="Saturday, 15:00 · Rigueira Bar"
          action={
            <IconButton
              label={starred ? 'Remove from favourites' : 'Add to favourites'}
              aria-pressed={starred}
              color={starred ? 'warning' : undefined}
              icon={<StarIcon className="size-5" />}
              onClick={() => setStarred(!starred)}
            />
          }
        />
        <div className="flex flex-wrap gap-2">
          <Chip>Bachata</Chip>
          <Chip>€15</Chip>
        </div>
        <CardActions>
          <Button size="small" variant={going ? 'secondary' : 'primary'} onClick={() => setGoing(!going)}>
            {going ? 'Not going' : 'Going'}
          </Button>
        </CardActions>
      </Card>
    )
  },
}
