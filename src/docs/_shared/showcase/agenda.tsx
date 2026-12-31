// Showcase sample: the Lisbon Dance agenda as a phone app. On a phone it fills the width; on wider screens it sits in a
// phone frame. The parts live in ./agenda/.
import {
  CalendarPlusIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CompassIcon,
  FunnelIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  MusicNotesIcon,
  PlusIcon,
  ShareNetworkIcon,
  SneakerMoveIcon,
  StorefrontIcon,
  UserIcon,
  XIcon,
} from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../../hooks/use-prefers-reduced-motion'
import { AppBar } from '../../../components/ui/app-bar'
import { BottomNavigation } from '../../../components/ui/bottom-navigation'
import { Button, IconButton } from '../../../components/ui/button'
import { Empty } from '../../../components/ui/empty'
import type { NavItem, RenderNavLink } from '../../../components/ui/nav-link'
import { SpeedDial } from '../../../components/ui/speed-dial'
import { TextField } from '../../../components/ui/text-field'
import { matchesAll } from '../../../lib/match-ranges'
import { toast, Toaster } from '../../../components/ui/toaster'
import { cn } from '../../../lib/utils'
import {
  type DanceEvent,
  dayHeading,
  dayOfMonth,
  EVENTS,
  longDate,
  lowestPrice,
  monthLabel,
  type Style,
  TODAY,
  weekDates,
  weekday,
} from './agenda/data'
import { EventCard, EventCardSkeleton } from './agenda/event-card'
import {
  countFilters,
  EventDetailsSheet,
  type Filters,
  FiltersSheet,
  MAX_PRICE,
  NO_FILTERS,
  StyleChips,
  SuggestSheet,
} from './agenda/sheets'
import { MapView, ProfileView, SavedView } from './agenda/tabs'

type Tab = 'agenda' | 'map' | 'saved' | 'profile'
type Sheet = { kind: 'filters' } | { kind: 'details'; event: DanceEvent } | { kind: 'suggest'; what: 'event' | 'venue' }

const WEEKS = 2
/** How long the skeleton cards show when another week loads. */
const LOADING_MS = 600

const NAV: readonly (NavItem & { tab: Tab })[] = [
  { tab: 'agenda', href: '#agenda', label: 'Agenda', icon: SneakerMoveIcon },
  { tab: 'map', href: '#map', label: 'Map', icon: CompassIcon },
  { tab: 'saved', href: '#saved', label: 'Saved', icon: HeartIcon },
  { tab: 'profile', href: '#profile', label: 'Profile', icon: UserIcon },
]

const matchesFilters = (event: DanceEvent, filters: Filters, query: string) =>
  (filters.styles.length === 0 || filters.styles.includes(event.style)) &&
  (filters.freeOnly ? event.prices.length === 0 : filters.maxPrice >= MAX_PRICE || lowestPrice(event) <= filters.maxPrice) &&
  (filters.time === 'any' || event.time === filters.time) &&
  (!filters.area || event.neighbourhood === filters.area) &&
  (!query.trim() || matchesAll(`${event.title} ${event.venue} ${event.host} ${event.neighbourhood}`, query))

/** The agenda of a dance-events app for phones: week strip, styles, search, filters, event details, map, saved events and profile. */
export function PhoneAgenda() {
  const reducedMotion = usePrefersReducedMotion()
  const [tab, setTab] = useState<Tab>('agenda')
  const [week, setWeek] = useState(0)
  const [activeDay, setActiveDay] = useState(TODAY)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState<string[]>(['e7'])
  const [favourites, setFavourites] = useState<Style[]>(['Kizomba', 'Bachata'])
  // The last sheet stays while it slides out; `key` starts each one afresh.
  const [sheet, setSheet] = useState<{ content: Sheet; key: number; open: boolean } | null>(null)
  const openSheet = (content: Sheet) => setSheet({ content, key: (sheet?.key ?? 0) + 1, open: true })
  const content = sheet?.content
  const closeSheet = () => setSheet((current) => current && { ...current, open: false })

  const scrollRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  // While the list scrolls to a picked day, scrolling doesn't change the picked day.
  const jumping = useRef(false)

  const dates = weekDates(week)
  const weekEvents = EVENTS.filter((event) => dates.includes(event.date))
  const visible = weekEvents.filter((event) => matchesFilters(event, filters, query))
  const activeFilters = countFilters(filters)
  const savedEvents = EVENTS.filter((event) => saved.includes(event.id))

  // One message at a time: a new one takes the place of the last.
  const say = (text: string, undo?: () => void) => {
    const id = 'agenda'
    toast(text, {
      id,
      placement: 'bottom',
      duration: 5000,
      action: undo && (
        <Button
          variant="ghost"
          size="small"
          onClick={() => {
            undo()
            toast.dismiss(id)
          }}
        >
          Undo
        </Button>
      ),
    })
  }

  const toggleSave = (event: DanceEvent) => {
    const before = saved
    const isSaved = saved.includes(event.id)
    setSaved(isSaved ? saved.filter((id) => id !== event.id) : [...saved, event.id])
    say(isSaved ? `Removed ${event.title} from saved.` : `Saved ${event.title}.`, () => setSaved(before))
  }

  const changeWeek = (next: number) => {
    setWeek(next)
    setActiveDay(weekDates(next)[0])
    setLoading(true)
    scrollRef.current?.scrollTo({ top: 0 })
  }
  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLoading(false), LOADING_MS)
    return () => window.clearTimeout(timer)
  }, [loading])

  // Opening the search moves the focus into its field.
  useEffect(() => {
    if (searchOpen) searchRef.current?.querySelector('input')?.focus()
  }, [searchOpen])

  // Keeps the picked day in view in the strip.
  useEffect(() => {
    const strip = stripRef.current
    const button = strip?.querySelector<HTMLElement>(`[data-date="${activeDay}"]`)
    if (!strip || !button) return
    const left = button.offsetLeft - strip.clientWidth / 2 + button.clientWidth / 2
    strip.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [activeDay, reducedMotion])

  const jumpTo = (date: string) => {
    setActiveDay(date)
    const container = scrollRef.current
    const section = container?.querySelector<HTMLElement>(`[data-day="${date}"]`)
    if (!container || !section) return
    jumping.current = true
    container.scrollTo({ top: section.offsetTop, behavior: reducedMotion ? 'auto' : 'smooth' })
    window.setTimeout(() => (jumping.current = false), reducedMotion ? 50 : 600)
  }

  const onScroll = () => {
    const container = scrollRef.current
    if (!container || jumping.current || tab !== 'agenda') return
    let current = dates[0]
    for (const section of container.querySelectorAll<HTMLElement>('[data-day]')) {
      if (section.offsetTop <= container.scrollTop + 8) current = section.dataset.day ?? current
    }
    if (current !== activeDay) setActiveDay(current)
  }

  const renderLink: RenderNavLink = ({ href, className, children, 'aria-current': current }) => (
    <a
      href={href}
      className={className}
      aria-current={current}
      onClick={(event) => {
        event.preventDefault()
        setTab(NAV.find((item) => item.href === href)?.tab ?? 'agenda')
        scrollRef.current?.scrollTo({ top: 0 })
      }}
    >
      {children}
    </a>
  )

  const card = (event: DanceEvent) => (
    <EventCard
      event={event}
      query={query}
      saved={saved.includes(event.id)}
      onSave={() => toggleSave(event)}
      onOpen={() => openSheet({ kind: 'details', event })}
    />
  )

  const clearAll = () => {
    setFilters(NO_FILTERS)
    setQuery('')
  }

  return (
    <div className="flex justify-center sm:rounded-3xl sm:bg-muted sm:p-6">
      <section
        aria-label="Lisbon Dance phone app"
        className="relative isolate flex h-[46rem] w-full flex-col overflow-hidden border-y-2 border-border bg-background font-sans text-foreground sm:max-w-[24.5rem] sm:rounded-[2.25rem] sm:border-4 sm:border-b-8 sm:border-foreground/80 sm:shadow-xl"
      >
        <div className="z-10 shrink-0 bg-card">
          <AppBar sticky={false}>
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <MusicNotesIcon weight="bold" className="size-5" />
            </span>
            <h2 className="m-0 min-w-0 flex-1 truncate font-display text-lg font-bold min-[400px]:text-xl">Lisbon Dance</h2>
            <IconButton
              label={searchOpen ? 'Close search' : 'Search events'}
              aria-expanded={searchOpen}
              onClick={() => {
                if (searchOpen) setQuery('')
                setSearchOpen(!searchOpen)
                setTab('agenda')
              }}
              icon={searchOpen ? <XIcon className="size-6" /> : <MagnifyingGlassIcon className="size-6" />}
            />
            <span className="relative">
              <IconButton
                label={activeFilters > 0 ? `Filters, ${activeFilters} active` : 'Filters'}
                aria-haspopup="dialog"
                onClick={() => openSheet({ kind: 'filters' })}
                icon={<FunnelIcon weight={activeFilters > 0 ? 'fill' : 'regular'} className="size-6" />}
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
          </AppBar>

          {searchOpen && (
            <div ref={searchRef} className="border-b-2 border-border px-4 pb-3">
              <TextField
                label="Search events, venues and hosts"
                hideLabel
                type="search"
                placeholder="Search events, venues, hosts"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                startAdornment={<MagnifyingGlassIcon aria-hidden="true" className="size-5 text-muted-foreground" />}
                fullWidth
              />
            </div>
          )}

          {tab === 'agenda' && (
            <div className="border-b-2 border-border pb-2">
              <div className="flex items-center gap-1 px-2 pt-1">
                <IconButton
                  size="small"
                  label="Previous week"
                  disabled={week === 0}
                  onClick={() => changeWeek(week - 1)}
                  icon={<CaretLeftIcon weight="bold" className="size-4" />}
                />
                <p aria-live="polite" className="m-0 flex-1 text-center text-sm font-bold">
                  {monthLabel(dates)}
                </p>
                <IconButton
                  size="small"
                  label="Next week"
                  disabled={week === WEEKS - 1}
                  onClick={() => changeWeek(week + 1)}
                  icon={<CaretRightIcon weight="bold" className="size-4" />}
                />
              </div>
              <div
                ref={stripRef}
                role="group"
                aria-label="Days of the week"
                className="flex snap-x snap-mandatory gap-1 overflow-x-auto scroll-px-3 px-3 pt-1 [mask-image:linear-gradient(to_right,transparent,black_0.75rem,black_calc(100%-0.75rem),transparent)] [scrollbar-width:none]"
              >
                {dates.map((date) => {
                  const count = weekEvents.filter((event) => event.date === date && matchesFilters(event, filters, query)).length
                  const selected = date === activeDay
                  const today = date === TODAY
                  return (
                    <button
                      key={date}
                      type="button"
                      data-date={date}
                      aria-pressed={selected}
                      onClick={() => jumpTo(date)}
                      className={cn(
                        'flex min-w-12 flex-1 shrink-0 snap-start flex-col items-center gap-0.5 rounded-xl border-2 py-1.5 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
                        selected
                          ? 'border-primary-shadow bg-primary text-primary-foreground'
                          : today
                            ? 'border-primary-ink/40 text-primary-ink'
                            : 'border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      )}
                    >
                      {/* The visible text starts the name, so voice control can say "Tue 29". */}
                      <span className="text-[11px] font-semibold uppercase">{today ? 'Today' : weekday(date)}</span>
                      <span className="text-base">{dayOfMonth(date)}</span>
                      <span className="sr-only">
                        , {longDate(date)}, {count} {count === 1 ? 'event' : 'events'}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 rounded-full',
                          count === 0 ? 'bg-transparent' : selected ? 'bg-primary-foreground' : 'bg-primary-ink',
                        )}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pb-32">
          {tab === 'agenda' && (
            <>
              <StyleChips
                value={filters.styles}
                onChange={(styles) => setFilters({ ...filters, styles })}
                className="overflow-x-auto px-4 pt-3 pb-1 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] [scrollbar-width:none]"
              />
              {loading ? (
                <div aria-busy="true" className="flex flex-col gap-3 p-4">
                  <span role="status" className="sr-only">
                    Loading the week…
                  </span>
                  <EventCardSkeleton />
                  <EventCardSkeleton />
                </div>
              ) : visible.length === 0 ? (
                <Empty
                  className="py-10"
                  description={query ? `Nothing matches “${query}” this week.` : 'No events match your filters this week.'}
                >
                  <Button variant="secondary" size="small" onClick={clearAll}>
                    Clear filters
                  </Button>
                </Empty>
              ) : (
                dates.map((date) => {
                  const events = visible.filter((event) => event.date === date)
                  return (
                    <section key={date} data-day={date} aria-labelledby={`agenda-${date}`}>
                      <h3
                        id={`agenda-${date}`}
                        className="sticky top-0 z-[5] m-0 bg-background/95 px-4 pt-3 pb-2 font-display text-lg font-bold backdrop-blur-sm"
                      >
                        {dayHeading(date)}
                      </h3>
                      {events.length > 0 ? (
                        <ul className="m-0 flex list-none flex-col gap-3 px-4 pb-2">
                          {events.map((event) => (
                            <li key={event.id}>{card(event)}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="m-0 px-4 pb-3 text-sm text-muted-foreground">Nothing on this day with your filters.</p>
                      )}
                    </section>
                  )
                })
              )}
            </>
          )}
          {tab === 'map' && <MapView events={visible} renderEvent={card} />}
          {tab === 'saved' && <SavedView events={savedEvents} renderEvent={card} onBrowse={() => setTab('agenda')} />}
          {tab === 'profile' && <ProfileView styles={favourites} onStyles={setFavourites} />}
        </div>

        {tab === 'agenda' && (
          <SpeedDial
            label="Quick actions"
            icon={<PlusIcon weight="bold" className="size-6" />}
            className="absolute right-4 bottom-24 z-20"
            actions={[
              {
                label: 'Suggest an event',
                icon: <CalendarPlusIcon className="size-5" />,
                onClick: () => openSheet({ kind: 'suggest', what: 'event' }),
              },
              {
                label: 'Suggest a venue',
                icon: <StorefrontIcon className="size-5" />,
                onClick: () => openSheet({ kind: 'suggest', what: 'venue' }),
              },
              {
                label: 'Share this week',
                icon: <ShareNetworkIcon className="size-5" />,
                onClick: () => say(`Link to the week of ${longDate(dates[0])} copied.`),
              },
            ]}
          />
        )}

        <BottomNavigation
          label="Main"
          fixed={false}
          className="z-10 shrink-0"
          renderLink={renderLink}
          items={NAV.map(({ tab: item, ...rest }) => ({ ...rest, active: item === tab }))}
        />

        {sheet && content?.kind === 'filters' && (
          <FiltersSheet
            key={sheet.key}
            open={sheet.open}
            filters={filters}
            count={(draft) => weekEvents.filter((event) => matchesFilters(event, draft, query)).length}
            onApply={setFilters}
            onClose={closeSheet}
          />
        )}
        {sheet && content?.kind === 'details' && (
          <EventDetailsSheet
            key={sheet.key}
            open={sheet.open}
            event={content.event}
            saved={saved.includes(content.event.id)}
            onSave={() => toggleSave(content.event)}
            onMessage={say}
            onClose={closeSheet}
          />
        )}
        {sheet && content?.kind === 'suggest' && (
          <SuggestSheet key={sheet.key} open={sheet.open} kind={content.what} onSent={say} onClose={closeSheet} />
        )}
      </section>

      <Toaster />
    </div>
  )
}
