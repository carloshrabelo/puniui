// Data of the Event agenda sample: two weeks of dance events in Lisbon, from Monday 28 December 2026.

export type Style = 'Salsa' | 'Bachata' | 'Kizomba' | 'Zouk' | 'Tango' | 'Swing'
export type TimeOfDay = 'any' | 'afternoon' | 'evening' | 'late'
export type Neighbourhood = 'Cais do Sodré' | 'Santos' | 'Santa Apolónia' | 'Intendente' | 'Arroios' | 'Graça' | 'Estrela' | 'Belém'

export type DanceEvent = {
  id: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  title: string
  style: Style
  /** Who teaches, plays or hosts. */
  host: string
  venue: string
  neighbourhood: Neighbourhood
  start: string
  end: string
  time: Exclude<TimeOfDay, 'any'>
  /** Prices in euros; an empty list means free. */
  prices: { value: number; label?: string }[]
  going: number
  soldOut?: boolean
  description: string
}

export const STYLES: readonly Style[] = ['Salsa', 'Bachata', 'Kizomba', 'Zouk', 'Tango', 'Swing']

/** Emoji and selected colour of each style's chip and tag (theme tokens, so both modes stay readable). */
export const STYLE_LOOK: Record<Style, { emoji: string; chip: string; ink: string }> = {
  Salsa: { emoji: '💃', chip: 'bg-destructive text-destructive-foreground', ink: 'text-destructive-ink' },
  Bachata: { emoji: '🌹', chip: 'bg-badge text-badge-foreground', ink: 'text-primary-ink' },
  Kizomba: { emoji: '🌙', chip: 'bg-primary text-primary-foreground', ink: 'text-primary-ink' },
  Zouk: { emoji: '🌊', chip: 'bg-info text-info-foreground', ink: 'text-info-ink' },
  Tango: { emoji: '🎻', chip: 'bg-warning text-warning-foreground', ink: 'text-warning-ink' },
  Swing: { emoji: '🎷', chip: 'bg-success text-success-foreground', ink: 'text-success-ink' },
}

export const NEIGHBOURHOODS: readonly Neighbourhood[] = [
  'Belém',
  'Estrela',
  'Santos',
  'Cais do Sodré',
  'Intendente',
  'Arroios',
  'Graça',
  'Santa Apolónia',
]

/** Where each neighbourhood sits on the sample's map, in % of its width and height. */
export const MAP_POSITION: Record<Neighbourhood, { x: number; y: number }> = {
  Belém: { x: 10, y: 74 },
  Estrela: { x: 34, y: 46 },
  Santos: { x: 40, y: 66 },
  'Cais do Sodré': { x: 52, y: 72 },
  Intendente: { x: 60, y: 34 },
  Arroios: { x: 66, y: 18 },
  Graça: { x: 72, y: 44 },
  'Santa Apolónia': { x: 82, y: 62 },
}

/** The sample's "now": Monday 28 December 2026, 19:30. */
export const TODAY = '2026-12-28'
export const NOW = '19:30'

const DAY_MS = 86_400_000
const startOfWeek = Date.UTC(2026, 11, 28)

/** The seven ISO dates of a week, `week` 0 being the one of TODAY. */
export const weekDates = (week: number) =>
  Array.from({ length: 7 }, (_, index) => new Date(startOfWeek + (week * 7 + index) * DAY_MS).toISOString().slice(0, 10))

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`))

export const weekday = (iso: string) => format(iso, { weekday: 'short' })
export const dayOfMonth = (iso: string) => format(iso, { day: 'numeric' })
export const longDate = (iso: string) => format(iso, { weekday: 'long', day: 'numeric', month: 'long' })
export const monthLabel = (dates: readonly string[]) => {
  const first = format(dates[0], { month: 'long', year: 'numeric' })
  const last = format(dates.at(-1)!, { month: 'long', year: 'numeric' })
  return first === last ? first : `${format(dates[0], { month: 'short' })} – ${format(dates.at(-1)!, { month: 'short', year: 'numeric' })}`
}

/** "Tonight", "Tomorrow" or the date, for the day headers. */
export const dayHeading = (iso: string) => {
  const diff = Math.round((Date.parse(iso) - Date.parse(TODAY)) / DAY_MS)
  if (diff === 0) return `Tonight · ${format(iso, { weekday: 'short', day: 'numeric', month: 'short' })}`
  if (diff === 1) return `Tomorrow · ${format(iso, { weekday: 'short', day: 'numeric', month: 'short' })}`
  return longDate(iso)
}

const minutes = (time: string) => {
  const [hours, mins] = time.split(':').map(Number)
  return hours * 60 + mins
}

/** The badge on a card: sold out, starting within the hour, or tonight. */
export const eventBadge = (event: DanceEvent): string | null => {
  if (event.soldOut) return 'Sold out'
  if (event.date !== TODAY) return null
  const wait = minutes(event.start) - minutes(NOW)
  return wait >= 0 && wait <= 60 ? 'Starting soon' : 'Tonight'
}

export const lowestPrice = (event: DanceEvent) => (event.prices.length === 0 ? 0 : Math.min(...event.prices.map((price) => price.value)))

export const PEOPLE = ['Ana Lima', 'Bruno Costa', 'Carla Dias', 'Diogo Reis', 'Eva Martins', 'Filipe Sousa', 'Inês Rocha', 'Rui Costa']

export const EVENTS: readonly DanceEvent[] = [
  {
    id: 'e1',
    date: '2026-12-28',
    title: 'Kizomba practice',
    style: 'Kizomba',
    host: 'Marta Silva',
    venue: 'Casa Independente',
    neighbourhood: 'Intendente',
    start: '20:00',
    end: '23:00',
    time: 'evening',
    prices: [],
    going: 34,
    description: 'A relaxed practice in the ballroom upstairs. Marta opens with a 30-minute warm-up on connection and walks.',
  },
  {
    id: 'e2',
    date: '2026-12-28',
    title: 'Salsa social at Lux',
    style: 'Salsa',
    host: 'DJ Kiko',
    venue: 'Lux Frágil',
    neighbourhood: 'Santa Apolónia',
    start: '21:30',
    end: '01:00',
    time: 'evening',
    prices: [
      { value: 6, label: 'members' },
      { value: 8, label: 'non-members' },
    ],
    going: 82,
    description: 'Cuban and on1 salsa on the riverside floor, with a beginners’ corner until 22:30.',
  },
  {
    id: 'e3',
    date: '2026-12-29',
    title: 'Bachata sensual night',
    style: 'Bachata',
    host: 'Inês Rocha',
    venue: 'Titanic Sur Mer',
    neighbourhood: 'Cais do Sodré',
    start: '22:00',
    end: '02:00',
    time: 'late',
    prices: [
      { value: 5, label: 'members' },
      { value: 8, label: 'non-members' },
    ],
    going: 120,
    description: 'Inês teaches a sensual combo at 22:00, then the social runs until two.',
  },
  {
    id: 'e4',
    date: '2026-12-29',
    title: 'Tango milonga',
    style: 'Tango',
    host: 'Orquestra Lusitana',
    venue: 'Clube Ferroviário',
    neighbourhood: 'Santa Apolónia',
    start: '21:00',
    end: '00:30',
    time: 'evening',
    prices: [{ value: 10, label: 'entry' }],
    going: 46,
    soldOut: true,
    description: 'A traditional milonga with a live orchestra on the rooftop. Cabeceo, tandas and cortinas.',
  },
  {
    id: 'e5',
    date: '2026-12-30',
    title: 'Zouk afternoon in the park',
    style: 'Zouk',
    host: 'Zouk Lisboa',
    venue: 'Jardim da Estrela',
    neighbourhood: 'Estrela',
    start: '16:00',
    end: '19:00',
    time: 'afternoon',
    prices: [],
    going: 27,
    description: 'Bring water and comfortable shoes: open-air zouk by the bandstand, all levels.',
  },
  {
    id: 'e6',
    date: '2026-12-30',
    title: 'Swing jam',
    style: 'Swing',
    host: 'Lisbon Swing',
    venue: 'Damas',
    neighbourhood: 'Graça',
    start: '21:30',
    end: '00:00',
    time: 'evening',
    prices: [{ value: 6, label: 'entry' }],
    going: 38,
    description: 'Lindy hop and balboa to a jazz trio, with a jam circle at midnight.',
  },
  {
    id: 'e7',
    date: '2026-12-31',
    title: 'New Year’s Eve Latin party',
    style: 'Salsa',
    host: 'Pas de Deux',
    venue: 'Pavilhão Carlos Lopes',
    neighbourhood: 'Arroios',
    start: '22:00',
    end: '05:00',
    time: 'late',
    prices: [
      { value: 25, label: 'early bird' },
      { value: 35, label: 'at the door' },
    ],
    going: 310,
    description: 'Three rooms (salsa, bachata, kizomba), a countdown on the main floor and dancing until five.',
  },
  {
    id: 'e8',
    date: '2027-01-01',
    title: 'Kizomba recovery social',
    style: 'Kizomba',
    host: 'DJ Nelson',
    venue: 'B.Leza',
    neighbourhood: 'Cais do Sodré',
    start: '17:00',
    end: '22:00',
    time: 'afternoon',
    prices: [{ value: 7, label: 'entry' }],
    going: 64,
    description: 'An afternoon social to start the year slowly, with semba and urban kiz.',
  },
  {
    id: 'e9',
    date: '2027-01-02',
    title: 'Bachata workshop and social',
    style: 'Bachata',
    host: 'Rui Costa',
    venue: 'Pas de Deux studio',
    neighbourhood: 'Arroios',
    start: '19:00',
    end: '01:00',
    time: 'evening',
    prices: [
      { value: 15, label: 'workshop' },
      { value: 8, label: 'social' },
    ],
    going: 51,
    description: 'Two hours of footwork and turn patterns, then a social with the workshop playlist.',
  },
  {
    id: 'e10',
    date: '2027-01-02',
    title: 'Late salsa at Barrio Latino',
    style: 'Salsa',
    host: 'DJ Kiko',
    venue: 'Barrio Latino',
    neighbourhood: 'Santos',
    start: '23:30',
    end: '04:00',
    time: 'late',
    prices: [{ value: 10, label: 'with a drink' }],
    going: 95,
    description: 'Timba and salsa dura until late. The entry includes a drink at the bar.',
  },
  {
    id: 'e11',
    date: '2027-01-03',
    title: 'Sunday tango by the river',
    style: 'Tango',
    host: 'Tango Lisboa',
    venue: 'Ribeira das Naus',
    neighbourhood: 'Cais do Sodré',
    start: '17:30',
    end: '20:30',
    time: 'afternoon',
    prices: [],
    going: 40,
    description: 'An open-air practica on the river steps at sunset. Free, everyone welcome.',
  },
  {
    id: 'e12',
    date: '2027-01-05',
    title: 'Beginners’ salsa class',
    style: 'Salsa',
    host: 'Ana Lima',
    venue: 'Pas de Deux studio',
    neighbourhood: 'Arroios',
    start: '19:00',
    end: '20:30',
    time: 'evening',
    prices: [{ value: 12, label: 'drop-in' }],
    going: 18,
    description: 'Start from zero: basic steps, timing and your first turns. No partner needed.',
  },
  {
    id: 'e13',
    date: '2027-01-06',
    title: 'Zouk social night',
    style: 'Zouk',
    host: 'Zouk Lisboa',
    venue: 'Lounge Belém',
    neighbourhood: 'Belém',
    start: '21:00',
    end: '01:00',
    time: 'evening',
    prices: [{ value: 8, label: 'entry' }],
    going: 44,
    description: 'Brazilian zouk by the river in Belém, with a short pattern class at 21:00.',
  },
  {
    id: 'e14',
    date: '2027-01-08',
    title: 'Kizomba festival warm-up',
    style: 'Kizomba',
    host: 'Marta Silva',
    venue: 'Casa Independente',
    neighbourhood: 'Intendente',
    start: '22:00',
    end: '03:00',
    time: 'late',
    prices: [
      { value: 10, label: 'members' },
      { value: 15, label: 'non-members' },
    ],
    going: 140,
    description: 'The warm-up party of the Lisbon kizomba festival, with guest DJs from Luanda.',
  },
  {
    id: 'e15',
    date: '2027-01-09',
    title: 'Swing on the square',
    style: 'Swing',
    host: 'Lisbon Swing',
    venue: 'Largo da Graça',
    neighbourhood: 'Graça',
    start: '16:00',
    end: '18:30',
    time: 'afternoon',
    prices: [],
    going: 33,
    description: 'An afternoon lindy hop session on the square, with a taster class for newcomers.',
  },
]
