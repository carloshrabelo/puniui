import { MapPinIcon, SignOutIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Avatar } from '../../../../components/ui/avatar'
import { Button } from '../../../../components/ui/button'
import { Card } from '../../../../components/ui/card'
import { Empty } from '../../../../components/ui/empty'
import { Switch } from '../../../../components/ui/switch'
import { cn } from '../../../../lib/utils'
import { type DanceEvent, MAP_POSITION, type Neighbourhood, NEIGHBOURHOODS, type Style } from './data'
import { LisbonShape, StyleChips } from './sheets'

/** The venues on a stylised map of Lisbon: picking a pin selects its neighbourhood in the list, and the other way round. */
export function MapView({ events, renderEvent }: { events: readonly DanceEvent[]; renderEvent: (event: DanceEvent) => React.ReactNode }) {
  const areas = NEIGHBOURHOODS.filter((area) => events.some((event) => event.neighbourhood === area))
  const [area, setArea] = useState<Neighbourhood | null>(areas[0] ?? null)
  const shown = events.filter((event) => event.neighbourhood === area)
  return (
    <div className="flex flex-col gap-3 p-4">
      <h3 className="m-0 font-display text-lg font-bold">This week on the map</h3>
      <div role="group" aria-label="Neighbourhoods" className="relative h-60 overflow-hidden rounded-2xl border-2 border-border bg-muted">
        <LisbonShape />
        <span aria-hidden="true" className="absolute bottom-2 left-3 text-xs font-bold tracking-widest text-info-ink uppercase">
          Rio Tejo
        </span>
        {areas.map((name) => {
          const { x, y } = MAP_POSITION[name]
          const count = events.filter((event) => event.neighbourhood === name).length
          const selected = name === area
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              aria-label={`${name}, ${count} ${count === 1 ? 'event' : 'events'}`}
              onClick={() => setArea(name)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={cn(
                'absolute flex size-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 font-bold shadow-md transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                selected
                  ? 'z-10 scale-110 border-primary-shadow bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:scale-105',
              )}
            >
              <MapPinIcon aria-hidden="true" weight={selected ? 'fill' : 'bold'} className="size-4" />
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-badge text-[11px] text-badge-foreground"
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>
      <div role="group" aria-label="Pick a neighbourhood" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {areas.map((name) => (
          <Button
            key={name}
            size="small"
            variant={name === area ? 'primary' : 'secondary'}
            aria-pressed={name === area}
            onClick={() => setArea(name)}
            className="shrink-0"
          >
            {name}
          </Button>
        ))}
      </div>
      {area ? (
        <>
          <h4 className="m-0 font-display text-base font-bold">
            {area} · {shown.length} {shown.length === 1 ? 'event' : 'events'}
          </h4>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {shown.map((event) => (
              <li key={event.id}>{renderEvent(event)}</li>
            ))}
          </ul>
        </>
      ) : (
        <Empty description="No events match your filters this week." />
      )}
    </div>
  )
}

export function SavedView({
  events,
  renderEvent,
  onBrowse,
}: {
  events: readonly DanceEvent[]
  renderEvent: (event: DanceEvent) => React.ReactNode
  onBrowse: () => void
}) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <h3 className="m-0 font-display text-lg font-bold">Saved events</h3>
      {events.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {events.map((event) => (
            <li key={event.id}>{renderEvent(event)}</li>
          ))}
        </ul>
      ) : (
        <Empty description="Tap the heart on an event to keep it here.">
          <Button size="small" onClick={onBrowse}>
            Browse the agenda
          </Button>
        </Empty>
      )}
    </div>
  )
}

export function ProfileView({ styles, onStyles }: { styles: readonly Style[]; onStyles: (styles: Style[]) => void }) {
  const [reminders, setReminders] = useState(true)
  const [newEvents, setNewEvents] = useState(true)
  const [digest, setDigest] = useState(false)
  return (
    <div className="flex flex-col gap-4 p-4">
      <Card className="flex items-center gap-3 p-4">
        <Avatar name="Sofia Almeida" size="large" />
        <div className="min-w-0">
          <h3 className="m-0 font-display text-lg font-bold">Sofia Almeida</h3>
          <p className="m-0 text-sm text-muted-foreground">Dancing in Lisbon since 2021 · 23 events</p>
        </div>
      </Card>
      <section aria-labelledby="profile-styles" className="flex flex-col gap-2">
        <h3 id="profile-styles" className="m-0 font-display text-base font-bold">
          My styles
        </h3>
        <p className="m-0 text-sm text-muted-foreground">The agenda shows these first and tells you about new events.</p>
        <StyleChips value={styles} onChange={onStyles} className="flex-wrap" />
      </section>
      <section aria-labelledby="profile-notifications" className="flex flex-col gap-3">
        <h3 id="profile-notifications" className="m-0 font-display text-base font-bold">
          Notifications
        </h3>
        <Switch checked={reminders} onChange={setReminders} label="Remind me on the day of saved events" />
        <Switch checked={newEvents} onChange={setNewEvents} label="New events in my styles" />
        <Switch checked={digest} onChange={setDigest} label="Weekly digest on Monday" />
      </section>
      <Button variant="ghost" startIcon={<SignOutIcon className="size-5" />} className="self-start">
        Sign out
      </Button>
    </div>
  )
}
