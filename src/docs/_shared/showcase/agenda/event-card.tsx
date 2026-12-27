import { ClockIcon, HeartIcon, MapPinIcon } from '@phosphor-icons/react'
import { Avatar, AvatarGroup } from '../../../../components/ui/avatar'
import { IconButton } from '../../../../components/ui/button'
import { Card } from '../../../../components/ui/card'
import { Highlight } from '../../../../components/ui/highlight'
import { Skeleton } from '../../../../components/ui/skeleton'
import { Tag, TagGroup } from '../../../../components/ui/tag'
import { cn } from '../../../../lib/utils'
import { photo } from '../../photos'
import { type DanceEvent, EVENTS, eventBadge, PEOPLE, STYLE_LOOK, STYLES } from './data'

/** A decorative cover for each event: the same picture every time, varied by style. */
export const coverOf = (event: DanceEvent) => photo(STYLES.indexOf(event.style) + EVENTS.indexOf(event), 640, 260)

export function EventPrices({ event, size = 'small' }: { event: DanceEvent; size?: 'small' | 'medium' }) {
  return (
    <TagGroup label="Prices" size={size}>
      {event.prices.length === 0 ? (
        <Tag size={size} value="Free" color="primary" />
      ) : (
        event.prices.map((price, index) => (
          <Tag
            key={price.label ?? index}
            size={size}
            value={`€${price.value}`}
            label={price.label}
            color={index === 0 ? 'primary' : 'neutral'}
          />
        ))
      )}
    </TagGroup>
  )
}

export function Going({ event, size = 'small' }: { event: DanceEvent; size?: 'small' | 'medium' }) {
  const faces = PEOPLE.slice(EVENTS.indexOf(event) % 4, (EVENTS.indexOf(event) % 4) + 3)
  return (
    <div className="flex items-center gap-2">
      <AvatarGroup size={size} max={4} total={event.going} label={`${event.going} people going`}>
        {faces.map((name) => (
          <Avatar key={name} name={name} size={size} />
        ))}
      </AvatarGroup>
      <span aria-hidden="true" className="text-xs font-semibold text-muted-foreground">
        {event.going} going
      </span>
    </div>
  )
}

export function EventBadge({ event, className }: { event: DanceEvent; className?: string }) {
  const badge = eventBadge(event)
  if (!badge) return null
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-0.5 text-xs font-bold shadow-sm',
        badge === 'Sold out'
          ? 'bg-foreground text-background'
          : badge === 'Starting soon'
            ? 'bg-badge text-badge-foreground'
            : 'bg-primary text-primary-foreground',
        className,
      )}
    >
      {badge}
    </span>
  )
}

/** One event in the list. The title is the button that opens the details; it covers the whole card. */
export function EventCard({
  event,
  query,
  saved,
  selected,
  onSave,
  onOpen,
}: {
  event: DanceEvent
  query: string
  saved: boolean
  selected?: boolean
  onSave: () => void
  onOpen: () => void
}) {
  const look = STYLE_LOOK[event.style]
  return (
    <Card
      as="article"
      selected={selected}
      className="relative overflow-hidden p-0 has-[button[data-open]:focus-visible]:outline-2 has-[button[data-open]:focus-visible]:outline-offset-2 has-[button[data-open]:focus-visible]:outline-ring"
    >
      <div className="relative h-24">
        <img src={coverOf(event)} alt="" className="size-full object-cover" />
        <EventBadge event={event} className="absolute top-2 left-2" />
      </div>
      <div className="flex flex-col gap-1.5 p-4 pt-3">
        <p className={cn('m-0 text-xs font-bold tracking-wide uppercase', look.ink)}>
          <span aria-hidden="true">{look.emoji} </span>
          {event.style}
        </p>
        <h3 className="m-0 pr-10 font-display text-lg leading-tight font-bold">
          <button
            type="button"
            data-open=""
            aria-haspopup="dialog"
            onClick={onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-['']"
          >
            <Highlight text={event.title} query={query} />
          </button>
        </h3>
        <p className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
          <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
          {event.start}–{event.end} · <Highlight text={event.host} query={query} />
        </p>
        <p className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
          <span className="min-w-0">
            <Highlight text={event.venue} query={query} />, {event.neighbourhood}
          </span>
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <EventPrices event={event} />
          <Going event={event} />
        </div>
      </div>
      {/* Above the title's cover, so it saves instead of opening the details. */}
      <IconButton
        size="small"
        label={`Save ${event.title}`}
        aria-pressed={saved}
        onClick={onSave}
        className="absolute top-[6.75rem] right-3 z-10"
        icon={<HeartIcon weight={saved ? 'fill' : 'regular'} className={cn('size-5', saved && 'text-destructive-ink')} />}
      />
    </Card>
  )
}

/** A placeholder card while a week loads. */
export function EventCardSkeleton() {
  return (
    <Card aria-hidden="true" className="overflow-hidden p-0">
      <Skeleton variant="rectangular" animation="wave" className="h-24 w-full" />
      <div className="flex flex-col gap-2 p-4 pt-3">
        <Skeleton variant="text" width="30%" />
        <Skeleton variant="text" width="75%" height={20} />
        <Skeleton variant="text" lines={2} />
        <div className="mt-1 flex gap-2">
          <Skeleton variant="chip" size="small" width={64} />
          <Skeleton variant="chip" size="small" width={64} />
        </div>
      </div>
    </Card>
  )
}
