// Showcase sample: the Lisbon Dance agenda as a phone app, inside a phone-sized frame that scrolls on its own.
import {
  BellIcon,
  CalendarPlusIcon,
  ClockIcon,
  CompassIcon,
  FunnelIcon,
  HeartIcon,
  MapPinIcon,
  MusicNotesIcon,
  PlusIcon,
  ShareNetworkIcon,
  SneakerMoveIcon,
  UserIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { AppBar } from '../../../components/ui/app-bar'
import { BottomNavigation } from '../../../components/ui/bottom-navigation'
import { BottomSheet } from '../../../components/ui/bottom-sheet'
import { Button, IconButton } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { ToggleChip } from '../../../components/ui/chip'
import { Empty } from '../../../components/ui/empty'
import type { NavItem, RenderNavLink } from '../../../components/ui/nav-link'
import { RadioGroup } from '../../../components/ui/radio-group'
import { SpeedDial } from '../../../components/ui/speed-dial'
import { Switch } from '../../../components/ui/switch'
import { Tag, TagGroup } from '../../../components/ui/tag'
import { cn } from '../../../lib/utils'

type Style = 'Salsa' | 'Bachata' | 'Kizomba' | 'Zouk' | 'Tango' | 'Swing'
type TimeOfDay = 'any' | 'afternoon' | 'evening' | 'late'
type Tab = 'agenda' | 'map' | 'saved' | 'profile'

type Event = {
  id: string
  day: number
  title: string
  style: Style
  venue: string
  start: string
  end: string
  time: Exclude<TimeOfDay, 'any'>
  /** Prices in euros; an empty list means free. */
  prices: { value: number; label?: string }[]
}

const STYLES: readonly Style[] = ['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Tango', 'Swing']

// One week, Monday 28 December 2026 to Sunday 3 January 2027.
const WEEK = [
  { day: 28, weekday: 'Mon' },
  { day: 29, weekday: 'Tue' },
  { day: 30, weekday: 'Wed' },
  { day: 31, weekday: 'Thu' },
  { day: 1, weekday: 'Fri' },
  { day: 2, weekday: 'Sat' },
  { day: 3, weekday: 'Sun' },
] as const

const LONG_DAY: Record<number, string> = {
  28: 'Monday 28 December',
  29: 'Tuesday 29 December',
  30: 'Wednesday 30 December',
  31: 'Thursday 31 December',
  1: 'Friday 1 January',
  2: 'Saturday 2 January',
  3: 'Sunday 3 January',
}

const EVENTS: readonly Event[] = [
  {
    id: 'e1',
    day: 28,
    title: 'Salsa social at Lux',
    style: 'Salsa',
    venue: 'Lux Frágil, Santa Apolónia',
    start: '21:30',
    end: '01:00',
    time: 'evening',
    prices: [{ value: 8, label: 'entry' }],
  },
  {
    id: 'e2',
    day: 28,
    title: 'Kizomba practice',
    style: 'Kizomba',
    venue: 'Casa Independente, Intendente',
    start: '20:00',
    end: '23:00',
    time: 'evening',
    prices: [],
  },
  {
    id: 'e3',
    day: 29,
    title: 'Bachata sensual night',
    style: 'Bachata',
    venue: 'Titanic Sur Mer, Cais do Sodré',
    start: '22:00',
    end: '02:00',
    time: 'late',
    prices: [
      { value: 5, label: 'members' },
      { value: 8, label: 'non-members' },
    ],
  },
  {
    id: 'e4',
    day: 29,
    title: 'Tango milonga',
    style: 'Tango',
    venue: 'Clube Ferroviário, Santa Apolónia',
    start: '21:00',
    end: '00:30',
    time: 'evening',
    prices: [{ value: 10, label: 'entry' }],
  },
  {
    id: 'e5',
    day: 30,
    title: 'Zouk afternoon in the park',
    style: 'Zouk',
    venue: 'Jardim da Estrela',
    start: '16:00',
    end: '19:00',
    time: 'afternoon',
    prices: [],
  },
  {
    id: 'e6',
    day: 30,
    title: 'Swing jam',
    style: 'Swing',
    venue: 'Damas, Graça',
    start: '21:30',
    end: '00:00',
    time: 'evening',
    prices: [{ value: 6, label: 'entry' }],
  },
  {
    id: 'e7',
    day: 31,
    title: 'New Year’s Eve Latin party',
    style: 'Salsa',
    venue: 'Pavilhão Carlos Lopes',
    start: '22:00',
    end: '05:00',
    time: 'late',
    prices: [
      { value: 25, label: 'early bird' },
      { value: 35, label: 'at the door' },
    ],
  },
  {
    id: 'e8',
    day: 1,
    title: 'Kizomba recovery social',
    style: 'Kizomba',
    venue: 'B.Leza, Cais do Sodré',
    start: '17:00',
    end: '22:00',
    time: 'afternoon',
    prices: [{ value: 7, label: 'entry' }],
  },
  {
    id: 'e9',
    day: 2,
    title: 'Bachata workshop and social',
    style: 'Bachata',
    venue: 'Pas de Deux studio, Arroios',
    start: '19:00',
    end: '01:00',
    time: 'evening',
    prices: [
      { value: 15, label: 'workshop' },
      { value: 8, label: 'social' },
    ],
  },
  {
    id: 'e10',
    day: 2,
    title: 'Late salsa at Barrio Latino',
    style: 'Salsa',
    venue: 'Barrio Latino, Santos',
    start: '23:30',
    end: '04:00',
    time: 'late',
    prices: [{ value: 10, label: 'with a drink' }],
  },
  {
    id: 'e11',
    day: 3,
    title: 'Sunday tango by the river',
    style: 'Tango',
    venue: 'Ribeira das Naus',
    start: '17:30',
    end: '20:30',
    time: 'afternoon',
    prices: [],
  },
]

const TIME_OPTIONS = [
  { value: 'any', label: 'Any time' },
  { value: 'afternoon', label: 'Afternoon (before 19:00)' },
  { value: 'evening', label: 'Evening (19:00–22:00)' },
  { value: 'late', label: 'Late night (after 22:00)' },
] as const satisfies readonly { value: TimeOfDay; label: string }[]

const NAV: readonly (NavItem & { tab: Tab })[] = [
  { tab: 'agenda', href: '#agenda', label: 'Agenda', icon: SneakerMoveIcon },
  { tab: 'map', href: '#map', label: 'Map', icon: CompassIcon },
  { tab: 'saved', href: '#saved', label: 'Saved', icon: HeartIcon },
  { tab: 'profile', href: '#profile', label: 'Profile', icon: UserIcon },
]

function EventCard({ event, saved, onSave }: { event: Event; saved: boolean; onSave: () => void }) {
  return (
    <Card as="article" className="flex flex-col gap-2 p-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-xs font-bold tracking-wide text-primary-ink uppercase">{event.style}</p>
          <h3 className="m-0 font-display text-lg leading-tight font-bold">{event.title}</h3>
        </div>
        <IconButton
          size="small"
          label={`Save ${event.title}`}
          aria-pressed={saved}
          onClick={onSave}
          icon={<HeartIcon weight={saved ? 'fill' : 'regular'} className={cn('size-5', saved && 'text-destructive-ink')} />}
        />
      </div>
      <p className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
        <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
        {event.start}–{event.end}
      </p>
      <p className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
        <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
        {event.venue}
      </p>
      <TagGroup label="Prices" size="small" className="mt-1">
        {event.prices.length === 0 ? (
          <Tag size="small" value="Free" color="primary" />
        ) : (
          event.prices.map((price, index) => (
            <Tag
              key={price.label ?? index}
              size="small"
              value={`€${price.value}`}
              label={price.label}
              color={index === 0 ? 'primary' : 'neutral'}
            />
          ))
        )}
      </TagGroup>
    </Card>
  )
}

function Filters({
  freeOnly,
  time,
  onApply,
  onClose,
}: {
  freeOnly: boolean
  time: TimeOfDay
  onApply: (freeOnly: boolean, time: TimeOfDay) => void
  onClose: () => void
}) {
  const [draftFree, setDraftFree] = useState(freeOnly)
  const [draftTime, setDraftTime] = useState<TimeOfDay>(time)
  return (
    <BottomSheet
      label="Filters"
      onClose={onClose}
      footer={(close) => (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => {
              setDraftFree(false)
              setDraftTime('any')
            }}
          >
            Reset
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              onApply(draftFree, draftTime)
              close()
            }}
          >
            Show events
          </Button>
        </div>
      )}
    >
      <div className="flex flex-col gap-5">
        <h2 className="m-0 font-display text-xl font-bold">Filters</h2>
        <Switch checked={draftFree} onChange={setDraftFree} label="Free events only" />
        <RadioGroup label="Time of day" options={TIME_OPTIONS} value={draftTime} onChange={setDraftTime} />
      </div>
    </BottomSheet>
  )
}

/** The agenda of a dance-events app for phones, in a phone frame: days, styles, filters, saved events and a speed dial. */
export function PhoneAgenda() {
  const [tab, setTab] = useState<Tab>('agenda')
  const [day, setDay] = useState<number>(28)
  const [styles, setStyles] = useState<Style[]>([])
  const [freeOnly, setFreeOnly] = useState(false)
  const [time, setTime] = useState<TimeOfDay>('any')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [saved, setSaved] = useState<string[]>(['e7'])
  const [announcement, setAnnouncement] = useState('')

  const matches = (event: Event) =>
    (styles.length === 0 || styles.includes(event.style)) &&
    (!freeOnly || event.prices.length === 0) &&
    (time === 'any' || event.time === time)
  const dayEvents = EVENTS.filter((event) => event.day === day && matches(event))
  const savedEvents = EVENTS.filter((event) => saved.includes(event.id))
  const activeFilters = styles.length + (freeOnly ? 1 : 0) + (time === 'any' ? 0 : 1)

  const toggleSave = (event: Event) => {
    const isSaved = saved.includes(event.id)
    setSaved(isSaved ? saved.filter((id) => id !== event.id) : [...saved, event.id])
    setAnnouncement(isSaved ? `${event.title} removed from saved events.` : `${event.title} saved.`)
  }
  const clearFilters = () => {
    setStyles([])
    setFreeOnly(false)
    setTime('any')
  }

  const renderLink: RenderNavLink = ({ href, className, children, 'aria-current': current }) => (
    <a
      href={href}
      className={className}
      aria-current={current}
      onClick={(event) => {
        event.preventDefault()
        setTab(NAV.find((item) => item.href === href)?.tab ?? 'agenda')
      }}
    >
      {children}
    </a>
  )

  const list = (events: readonly Event[]) => (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {events.map((event) => (
        <li key={event.id}>
          <EventCard event={event} saved={saved.includes(event.id)} onSave={() => toggleSave(event)} />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="flex justify-center rounded-3xl bg-muted p-3 sm:p-6">
      <section
        aria-label="Lisbon Dance phone app"
        className="relative flex h-[46rem] w-full max-w-[24.5rem] flex-col overflow-hidden rounded-[2.25rem] border-4 border-b-8 border-foreground/80 bg-background font-sans text-foreground shadow-xl"
      >
        <AppBar sticky={false} className="shrink-0">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <MusicNotesIcon weight="bold" className="size-5" />
          </span>
          <h2 className="m-0 min-w-0 flex-1 truncate font-display text-xl font-bold">Lisbon Dance</h2>
          {tab === 'agenda' && (
            <span className="relative">
              <IconButton
                label={activeFilters > 0 ? `Filters, ${activeFilters} active` : 'Filters'}
                aria-haspopup="dialog"
                onClick={() => setFiltersOpen(true)}
                icon={<FunnelIcon className="size-6" />}
              />
              {activeFilters > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-badge text-[11px] font-bold text-badge-foreground"
                >
                  {activeFilters}
                </span>
              )}
            </span>
          )}
        </AppBar>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {tab === 'agenda' && (
            <div className="flex flex-col gap-4 pb-28">
              <div role="group" aria-label="Day" className="flex gap-1 overflow-x-auto border-b-2 border-border bg-card px-3 py-2">
                {WEEK.map(({ day: date, weekday }) => {
                  const count = EVENTS.filter((event) => event.day === date).length
                  const selected = date === day
                  return (
                    <button
                      key={date}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDay(date)}
                      className={cn(
                        'flex min-w-11 flex-1 flex-col items-center gap-0.5 rounded-xl border-2 py-1.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                        selected
                          ? 'border-primary-shadow bg-primary text-primary-foreground'
                          : 'border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      )}
                    >
                      <span aria-hidden="true" className="text-[11px] font-semibold uppercase">
                        {weekday}
                      </span>
                      <span aria-hidden="true" className="text-base">
                        {date}
                      </span>
                      <span className="sr-only">
                        {weekday} {date}, {LONG_DAY[date]}, {count} events
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn('size-1.5 rounded-full', selected ? 'bg-primary-foreground' : 'bg-primary-ink')}
                      />
                    </button>
                  )
                })}
              </div>

              <div role="group" aria-label="Dance styles" className="flex flex-wrap gap-2 px-4">
                {STYLES.map((style) => (
                  <ToggleChip
                    key={style}
                    pressed={styles.includes(style)}
                    onClick={() => setStyles(styles.includes(style) ? styles.filter((item) => item !== style) : [...styles, style])}
                  >
                    {style}
                  </ToggleChip>
                ))}
              </div>

              <div className="flex flex-col gap-3 px-4">
                <h3 className="m-0 font-display text-lg font-bold">{LONG_DAY[day]}</h3>
                {dayEvents.length > 0 ? (
                  list(dayEvents)
                ) : (
                  <Empty description="No events match your filters on this day.">
                    <Button variant="secondary" size="small" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  </Empty>
                )}
              </div>
            </div>
          )}

          {tab === 'saved' && (
            <div className="flex flex-col gap-3 p-4 pb-28">
              <h3 className="m-0 font-display text-lg font-bold">Saved events</h3>
              {savedEvents.length > 0 ? list(savedEvents) : <Empty description="Tap the heart on an event to keep it here." />}
            </div>
          )}

          {tab === 'map' && (
            <div className="flex flex-col gap-3 p-4 pb-28">
              <h3 className="m-0 font-display text-lg font-bold">Map</h3>
              <div
                aria-hidden="true"
                className="relative h-72 overflow-hidden rounded-2xl border-2 border-border bg-[linear-gradient(135deg,var(--accent),var(--muted))]"
              >
                {[
                  ['top-10 left-12', 'bg-primary'],
                  ['top-28 left-40', 'bg-badge'],
                  ['top-44 left-20', 'bg-primary'],
                  ['top-20 right-10', 'bg-info'],
                ].map(([place, colour]) => (
                  <MapPinIcon key={place} weight="fill" className={cn('absolute size-8 rounded-full p-1 text-white', place, colour)} />
                ))}
              </div>
              <p className="m-0 text-sm text-muted-foreground">11 events this week, from Santos to Graça.</p>
            </div>
          )}

          {tab === 'profile' && (
            <div className="flex flex-col gap-4 p-4 pb-28">
              <h3 className="m-0 font-display text-lg font-bold">Profile</h3>
              <Empty description="Sign in to sync your saved events across devices.">
                <Button size="small">Sign in</Button>
              </Empty>
            </div>
          )}
        </div>

        <p role="status" className="sr-only">
          {announcement}
        </p>

        {tab === 'agenda' && (
          <SpeedDial
            label="Quick actions"
            icon={<PlusIcon weight="bold" className="size-6" />}
            className="absolute right-4 bottom-24"
            actions={[
              {
                label: 'Suggest an event',
                icon: <CalendarPlusIcon className="size-5" />,
                onClick: () => setAnnouncement('Thanks! The suggestion form would open here.'),
              },
              {
                label: 'Share this day',
                icon: <ShareNetworkIcon className="size-5" />,
                onClick: () => setAnnouncement(`Link to ${LONG_DAY[day]} copied.`),
              },
              {
                label: 'Remind me',
                icon: <BellIcon className="size-5" />,
                onClick: () => setAnnouncement('We will remind you on the day.'),
              },
            ]}
          />
        )}

        <BottomNavigation
          label="Main"
          fixed={false}
          className="shrink-0"
          renderLink={renderLink}
          items={NAV.map(({ tab: item, ...rest }) => ({ ...rest, active: item === tab }))}
        />

        {filtersOpen && (
          <Filters
            freeOnly={freeOnly}
            time={time}
            onApply={(free, when) => {
              setFreeOnly(free)
              setTime(when)
            }}
            onClose={() => setFiltersOpen(false)}
          />
        )}
      </section>
    </div>
  )
}
