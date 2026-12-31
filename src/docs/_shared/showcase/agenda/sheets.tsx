import { CalendarPlusIcon, ClockIcon, HeartIcon, MapPinIcon, ShareNetworkIcon, TicketIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { BottomSheet } from '../../../../components/ui/bottom-sheet'
import { Button } from '../../../../components/ui/button'
import { ToggleChip } from '../../../../components/ui/chip'
import { Segmented } from '../../../../components/ui/segmented'
import { Select } from '../../../../components/ui/select'
import { Slider } from '../../../../components/ui/slider'
import { Switch } from '../../../../components/ui/switch'
import { TextField } from '../../../../components/ui/text-field'
import { cn } from '../../../../lib/utils'
import {
  type DanceEvent,
  longDate,
  MAP_POSITION,
  type Neighbourhood,
  NEIGHBOURHOODS,
  type Style,
  STYLE_LOOK,
  STYLES,
  type TimeOfDay,
} from './data'
import { coverOf, EventBadge, EventPrices, Going } from './event-card'

export type Filters = {
  styles: Style[]
  freeOnly: boolean
  maxPrice: number
  time: TimeOfDay
  area: Neighbourhood | ''
}

export const MAX_PRICE = 40
export const NO_FILTERS: Filters = { styles: [], freeOnly: false, maxPrice: MAX_PRICE, time: 'any', area: '' }

export const countFilters = (filters: Filters) =>
  filters.styles.length +
  (filters.freeOnly ? 1 : 0) +
  (!filters.freeOnly && filters.maxPrice < MAX_PRICE ? 1 : 0) +
  (filters.time === 'any' ? 0 : 1) +
  (filters.area ? 1 : 0)

const TIME_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'late', label: 'Late' },
] as const satisfies readonly { value: TimeOfDay; label: string }[]

const AREA_OPTIONS = NEIGHBOURHOODS.map((area) => ({ value: area, label: area }))

export function StyleChips({
  value,
  onChange,
  className,
}: {
  value: readonly Style[]
  onChange: (styles: Style[]) => void
  className?: string
}) {
  return (
    <div role="group" aria-label="Dance styles" className={cn('flex gap-2', className)}>
      {STYLES.map((style) => (
        <ToggleChip
          key={style}
          icon={STYLE_LOOK[style].emoji}
          colorClassName={STYLE_LOOK[style].chip}
          pressed={value.includes(style)}
          onClick={() => onChange(value.includes(style) ? value.filter((item) => item !== style) : [...value, style])}
        >
          {style}
        </ToggleChip>
      ))}
    </div>
  )
}

/** Filters in a bottom sheet, applied together; the button says how many events they leave. */
export function FiltersSheet({
  open,
  filters,
  count,
  onApply,
  onClose,
}: {
  open: boolean
  filters: Filters
  count: (filters: Filters) => number
  onApply: (filters: Filters) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState(filters)
  const set = (patch: Partial<Filters>) => setDraft((current) => ({ ...current, ...patch }))
  const results = count(draft)
  return (
    <BottomSheet
      open={open}
      label="Filters"
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setDraft(NO_FILTERS)}>
            Reset
          </Button>
          <Button
            className="flex-[2]"
            onClick={() => {
              onApply(draft)
              onClose()
            }}
          >
            {results === 1 ? 'Show 1 event' : `Show ${results} events`}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <h2 className="m-0 font-display text-xl font-bold">Filters</h2>
        <div className="flex flex-col gap-2">
          <p className="m-0 text-sm font-bold">Styles</p>
          <StyleChips value={draft.styles} onChange={(styles) => set({ styles })} className="flex-wrap" />
        </div>
        <div className="flex flex-col gap-3">
          <Switch checked={draft.freeOnly} onChange={(freeOnly) => set({ freeOnly })} label="Free events only" />
          <Slider
            label="Maximum price"
            min={0}
            max={MAX_PRICE}
            step={5}
            value={draft.maxPrice}
            onChange={(maxPrice: number) => set({ maxPrice })}
            formatValue={(value) => (value >= MAX_PRICE ? 'Any' : `€${value}`)}
            disabled={draft.freeOnly}
          />
        </div>
        <Segmented label="Time of day" options={TIME_OPTIONS} value={draft.time} onChange={(time) => set({ time })} />
        <Select
          label="Neighbourhood"
          placeholder="All of Lisbon"
          options={AREA_OPTIONS}
          value={draft.area}
          onChange={(area) => set({ area })}
          fullWidth
        />
      </div>
    </BottomSheet>
  )
}

/** A small map with the venue's pin, standing in for a real map. */
export function MiniMap({ event }: { event: DanceEvent }) {
  const { x, y } = MAP_POSITION[event.neighbourhood]
  return (
    <div className="relative h-32 overflow-hidden rounded-2xl border-2 border-border bg-muted">
      <LisbonShape />
      <MapPinIcon
        aria-hidden="true"
        weight="fill"
        className="absolute size-8 -translate-x-1/2 -translate-y-full text-primary-ink drop-shadow"
        style={{ left: `${x}%`, top: `${y}%` }}
      />
    </div>
  )
}

/** A stylised outline of Lisbon: the city in card colour, the river below, a few avenues. */
export function LisbonShape() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d="M0 0H100V58C88 62 76 70 62 76C48 82 30 84 0 86Z" className="fill-card" />
      <path d="M0 86C30 84 48 82 62 76C76 70 88 62 100 58V100H0Z" className="fill-info/25" />
      <path
        d="M20 10L38 50L52 72M60 10L62 74M38 50L80 40M30 30L90 26"
        className="fill-none stroke-border"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The details of an event in a bottom sheet: description, map, people going, prices and actions. */
export function EventDetailsSheet({
  open,
  event,
  saved,
  onSave,
  onMessage,
  onClose,
}: {
  open: boolean
  event: DanceEvent
  saved: boolean
  onSave: () => void
  onMessage: (message: string) => void
  onClose: () => void
}) {
  return (
    <BottomSheet
      open={open}
      label={event.title}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            aria-pressed={saved}
            startIcon={<HeartIcon weight={saved ? 'fill' : 'regular'} className={cn('size-5', saved && 'text-destructive-ink')} />}
            onClick={onSave}
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button
            className="flex-1"
            disabled={event.soldOut}
            startIcon={<TicketIcon className="size-5" />}
            onClick={() => {
              onMessage(`Ticket for ${event.title} reserved.`)
              onClose()
            }}
          >
            {event.soldOut ? 'Sold out' : 'Buy ticket'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="relative -mx-1 h-32 overflow-hidden rounded-2xl">
          <img src={coverOf(event)} alt="" className="size-full object-cover" />
          <EventBadge event={event} className="absolute top-2 left-2" />
        </div>
        <div className="flex flex-col gap-1">
          <p className={cn('m-0 text-xs font-bold tracking-wide uppercase', STYLE_LOOK[event.style].ink)}>
            <span aria-hidden="true">{STYLE_LOOK[event.style].emoji} </span>
            {event.style} · with {event.host}
          </p>
          <h2 className="m-0 font-display text-2xl leading-tight font-bold">{event.title}</h2>
        </div>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <ClockIcon aria-hidden="true" className="size-4 shrink-0" />
            {longDate(event.date)}, {event.start}–{event.end}
          </li>
          <li className="flex items-center gap-2">
            <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
            {event.venue}, {event.neighbourhood}
          </li>
        </ul>
        <p className="m-0">{event.description}</p>
        <MiniMap event={event} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <EventPrices event={event} size="medium" />
          <Going event={event} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="small"
            className="flex-1 whitespace-nowrap"
            startIcon={<CalendarPlusIcon className="size-4" />}
            onClick={() => onMessage('Added to your calendar.')}
          >
            Add to calendar
          </Button>
          <Button
            variant="secondary"
            size="small"
            className="flex-1 whitespace-nowrap"
            startIcon={<ShareNetworkIcon className="size-4" />}
            onClick={() => onMessage('Link copied.')}
          >
            Share
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}

const STYLE_OPTIONS = STYLES.map((style) => ({ value: style, label: style }))

/** A short form to suggest an event or a venue; checks the required fields before sending. */
export function SuggestSheet({
  open,
  kind,
  onSent,
  onClose,
}: {
  open: boolean
  kind: 'event' | 'venue'
  onSent: (message: string) => void
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [style, setStyle] = useState<Style | ''>('')
  const [area, setArea] = useState<Neighbourhood | ''>('')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const nameError = tried && !name.trim()
  const title = kind === 'event' ? 'Suggest an event' : 'Suggest a venue'
  return (
    <BottomSheet
      open={open}
      label={title}
      onClose={onClose}
      footer={
        <Button
          fullWidth
          onClick={() => {
            setTried(true)
            if (!name.trim()) return
            onSent(kind === 'event' ? `Thanks! We’ll review “${name.trim()}”.` : `Thanks! We’ll visit ${name.trim()}.`)
            onClose()
          }}
        >
          Send suggestion
        </Button>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()} noValidate>
        <h2 className="m-0 font-display text-xl font-bold">{title}</h2>
        <TextField
          label={kind === 'event' ? 'Event name' : 'Venue name'}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={nameError}
          helperText={nameError ? 'Enter a name.' : undefined}
          fullWidth
        />
        {kind === 'event' && (
          <Select label="Style" placeholder="Pick a style" options={STYLE_OPTIONS} value={style} onChange={setStyle} fullWidth />
        )}
        <Select label="Neighbourhood" placeholder="Pick a neighbourhood" options={AREA_OPTIONS} value={area} onChange={setArea} fullWidth />
        <TextField
          label={kind === 'event' ? 'When and where' : 'Why dancers would like it'}
          multiline
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          fullWidth
        />
      </form>
    </BottomSheet>
  )
}
