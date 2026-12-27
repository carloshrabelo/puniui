// The Showcase gallery: a small app window made only of PuniUI components, with accent colours and its own light/dark.
import {
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  CalendarBlankIcon,
  ChartLineIcon,
  ChatCircleIcon,
  CheckIcon,
  CurrencyEurIcon,
  GearSixIcon,
  ListIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  MusicNotesIcon,
  PaperPlaneRightIcon,
  SignOutIcon,
  SquaresFourIcon,
  SunIcon,
  TicketIcon,
  UserIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react'
import { type CSSProperties, type FormEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Avatar } from '../../components/ui/avatar'
import { Button, IconButton } from '../../components/ui/button'
import { Card, CardHeader } from '../../components/ui/card'
import { Chip } from '../../components/ui/chip'
import { Empty } from '../../components/ui/empty'
import { Highlight } from '../../components/ui/highlight'
import { Content, Header, Layout, Sider, useSiderCollapsed } from '../../components/ui/layout'
import { Menu } from '../../components/ui/menu'
import type { NavItem, RenderNavLink } from '../../components/ui/nav-link'
import { Rating } from '../../components/ui/rating'
import { Segmented } from '../../components/ui/segmented'
import { SideNav } from '../../components/ui/side-nav'
import { Statistic } from '../../components/ui/statistic'
import { Switch } from '../../components/ui/switch'
import { Table, TableCell, TableHeadCell } from '../../components/ui/table'
import { TextField } from '../../components/ui/text-field'
import { matchesAll } from '../../lib/match-ranges'
import { cn } from '../../lib/utils'
import { tokens } from './theme-tokens'

// ---------------------------------------------------------------------------------------------------------------------
// Theme: the gallery sets every token itself, so it can be light on a dark page (and the other way round).

type Mode = 'light' | 'dark'

type Accent = { name: string; primary: string; shadow: string; ink: Record<Mode, string> }

// Each fill takes white text at 5:1 or more; each ink is 4.6:1 or more on the light background and 5.5:1 on dark cards.
export const accents: readonly Accent[] = [
  { name: 'Purple', primary: '#6d3fd9', shadow: '#4e2aa6', ink: { light: '#6d3fd9', dark: '#c98af5' } },
  { name: 'Blue', primary: '#1d64d8', shadow: '#134499', ink: { light: '#1d64d8', dark: '#8ab8ff' } },
  { name: 'Teal', primary: '#0f766e', shadow: '#0a4f4a', ink: { light: '#0f766e', dark: '#5eead4' } },
  { name: 'Pink', primary: '#c2185b', shadow: '#880e4f', ink: { light: '#c2185b', dark: '#f48fb1' } },
  { name: 'Orange', primary: '#b45309', shadow: '#7c3a06', ink: { light: '#b45309', dark: '#fdba74' } },
  { name: 'Green', primary: '#15803d', shadow: '#0f5a2b', ink: { light: '#15803d', dark: '#86efac' } },
]

function themeStyle(mode: Mode, accent: Accent): CSSProperties {
  const vars: Record<string, string> = { colorScheme: mode }
  for (const token of tokens) vars[`--${token.name}`] = mode === 'dark' ? (token.dark ?? token.light) : token.light
  vars['--primary'] = accent.primary
  vars['--primary-foreground'] = '#ffffff'
  vars['--primary-shadow'] = accent.shadow
  vars['--primary-ink'] = accent.ink[mode]
  vars['--ring'] = accent.ink[mode]
  return vars as CSSProperties
}

// ---------------------------------------------------------------------------------------------------------------------
// Small pieces

/** A tiny trend line with a soft area under it. Decorative unless it gets a `label`. */
function Sparkline({ values, good, label, className }: { values: readonly number[]; good: boolean; label?: string; className?: string }) {
  const width = 100
  const height = 32
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const line = values
    .map((value, i) => {
      const x = (i / (values.length - 1)) * width
      const y = height - 3 - ((value - min) / span) * (height - 6)
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(good ? 'text-success-ink' : 'text-destructive-ink', className)}
    >
      <path d={`${line} L${width} ${height} L0 ${height} Z`} fill="currentColor" opacity={0.15} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** The same numbers on every render: a small seeded random walk that drifts up or down. */
function series(seed: number, length: number, drift: number) {
  let state = seed * 9301 + 49297
  let value = 50
  return Array.from({ length }, () => {
    state = (state * 9301 + 49297) % 233280
    value += (state / 233280 - 0.5) * 12 + drift
    return value
  })
}

const changeChip = (change: number, good: boolean) => (
  <Chip size="small" colorClassName={good ? 'bg-success/15 text-success-ink' : 'bg-destructive/15 text-destructive-ink'}>
    {change > 0 ? '+' : '−'}
    {Math.abs(change)}%
  </Chip>
)

function ViewTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="m-0 font-display text-2xl font-bold">{children}</h2>
      {action}
    </div>
  )
}

const searchIcon = <MagnifyingGlassIcon aria-hidden="true" className="size-5 text-muted-foreground" />

// ---------------------------------------------------------------------------------------------------------------------
// Dashboard

type Status = 'paid' | 'pending' | 'cancelled'

const bookings: readonly { event: string; dancer: string; venue: string; amount: number; status: Status; rating: number }[] = [
  { event: 'Salsa night', dancer: 'Ana Lima', venue: 'Miradouro', amount: 12, status: 'paid', rating: 5 },
  { event: 'Bachata workshop', dancer: 'Tiago Costa', venue: 'Rigueira Bar', amount: 25, status: 'pending', rating: 4 },
  { event: 'Kizomba social', dancer: 'Marta Silva', venue: 'Casa Independente', amount: 10, status: 'paid', rating: 5 },
  { event: 'Zouk beginners', dancer: 'João Pereira', venue: 'Damas', amount: 15, status: 'cancelled', rating: 3 },
  { event: 'Forró party', dancer: 'Inês Rocha', venue: 'Rigueira Bar', amount: 8, status: 'paid', rating: 4 },
  { event: 'West Coast Swing', dancer: 'Rui Matos', venue: 'Miradouro', amount: 18, status: 'pending', rating: 4 },
]

const statusChip: Record<Status, { label: string; colorClassName: string }> = {
  paid: { label: 'Paid', colorClassName: 'bg-success/15 text-success-ink' },
  pending: { label: 'Pending', colorClassName: 'bg-warning/25 text-warning-ink' },
  cancelled: { label: 'Cancelled', colorClassName: 'bg-destructive/15 text-destructive-ink' },
}

const euros = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

function StatCard({ title, value, prefix, icon }: { title: string; value: number; prefix?: string; icon: ReactNode }) {
  return (
    <Card className="flex items-center justify-between gap-3">
      <Statistic title={title} value={value} prefix={prefix} locale="en-GB" valueClassName="text-2xl" />
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary-ink">
        {icon}
      </span>
    </Card>
  )
}

function Dashboard() {
  const [query, setQuery] = useState('')
  // Same matching as Highlight: every word, ignoring case and accents, with one typo allowed in longer words.
  const rows = bookings.filter(
    (b) => !query.trim() || matchesAll([b.event, b.dancer, b.venue, statusChip[b.status].label].join(' '), query),
  )
  return (
    <>
      <ViewTitle>Dashboard</ViewTitle>
      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
        <StatCard title="Tickets sold" value={1284} icon={<TicketIcon className="size-6" />} />
        <StatCard title="Revenue" value={18450} prefix="€" icon={<CurrencyEurIcon className="size-6" />} />
        <StatCard title="Events this month" value={32} icon={<CalendarBlankIcon className="size-6" />} />
        <StatCard title="Members" value={4512} icon={<UsersThreeIcon className="size-6" />} />
      </div>
      <Card className="mt-4 flex flex-col gap-4">
        <CardHeader title="Recent bookings" subheader={`${rows.length} of ${bookings.length}`} />
        <TextField
          label="Search bookings"
          hideLabel
          type="search"
          placeholder="Search by event, dancer or venue"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          startAdornment={searchIcon}
          fullWidth
        />
        {rows.length ? (
          <Table caption="Recent bookings" containerClassName="border-b-2">
            <thead>
              <tr>
                <TableHeadCell>Event</TableHeadCell>
                <TableHeadCell numeric>Amount</TableHeadCell>
                <TableHeadCell>Venue</TableHeadCell>
                <TableHeadCell>Status</TableHeadCell>
                <TableHeadCell>Rating</TableHeadCell>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.event}>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar name={b.event} variant="rounded" size="small" />
                      <div className="min-w-0">
                        <div className="font-bold whitespace-nowrap">
                          <Highlight text={b.event} query={query} />
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <Highlight text={b.dancer} query={query} />
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell numeric>{euros.format(b.amount)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Highlight text={b.venue} query={query} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" colorClassName={statusChip[b.status].colorClassName}>
                      <Highlight text={statusChip[b.status].label} query={query} />
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <Rating value={b.rating} readOnly size="small" label={`${b.event} rating`} />
                  </TableCell>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <Empty image="simple" size="small" description={`No bookings match “${query}”.`} />
        )}
      </Card>
    </>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Analytics

type Range = '7d' | '30d' | '90d'

const periods: Record<
  Range,
  { points: number; scale: number; values: [number, number, number, number]; changes: [number, number, number, number] }
> = {
  '7d': { points: 7, scale: 0.24, values: [5820, 2140, 44.1, 198], changes: [4, 6, 2, -3] },
  '30d': { points: 30, scale: 1, values: [24500, 8234, 42.3, 204], changes: [12, 8, -5, 15] },
  '90d': { points: 45, scale: 2.8, values: [68900, 21870, 40.8, 212], changes: [21, 17, -9, 11] },
}

const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 })
const duration = (seconds: number) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`

const metrics = [
  { title: 'Page views', format: (n: number) => compact.format(n), lowerIsBetter: false },
  { title: 'Visitors', format: (n: number) => compact.format(n), lowerIsBetter: false },
  { title: 'Bounce rate', format: (n: number) => `${n}%`, lowerIsBetter: true },
  { title: 'Average visit', format: duration, lowerIsBetter: false },
]

const pages = [
  { path: '/events/salsa-night', sessions: 12453, change: 24 },
  { path: '/venues/miradouro', sessions: 8721, change: 18 },
  { path: '/classes/bachata-beginners', sessions: 6534, change: -3 },
  { path: '/calendar', sessions: 5210, change: 7 },
  { path: '/community', sessions: 4102, change: 31 },
]

function Analytics() {
  const [range, setRange] = useState<Range>('30d')
  const period = periods[range]
  return (
    <>
      <ViewTitle
        action={
          <Segmented
            label="Period"
            value={range}
            onChange={setRange}
            options={[
              { value: '7d', label: '7 days' },
              { value: '30d', label: '30 days' },
              { value: '90d', label: '90 days' },
            ]}
          />
        }
      >
        Analytics
      </ViewTitle>
      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-4">
        {metrics.map((metric, i) => {
          const change = period.changes[i]
          const good = metric.lowerIsBetter ? change < 0 : change > 0
          return (
            <Card key={metric.title} className="flex flex-col gap-2 overflow-hidden pb-0">
              <div className="flex items-end justify-between gap-2">
                <Statistic
                  title={metric.title}
                  value={period.values[i]}
                  formatter={(v) => metric.format(Number(v))}
                  valueClassName="text-2xl"
                />
                {changeChip(change, good)}
              </div>
              <Sparkline
                values={series(i + 1 + range.length, period.points, change / 8)}
                good={good}
                className="-mx-5 h-12 w-[calc(100%+2.5rem)]"
              />
            </Card>
          )
        })}
      </div>
      <Card className="mt-4 flex flex-col gap-4">
        <CardHeader title="Top pages" subheader={`Sessions in the last ${range.replace('d', ' days')}`} />
        <Table caption="Top pages" containerClassName="border-b-2">
          <thead>
            <tr>
              <TableHeadCell>Page</TableHeadCell>
              <TableHeadCell>Trend</TableHeadCell>
              <TableHeadCell numeric>Sessions</TableHeadCell>
              <TableHeadCell numeric>Change</TableHeadCell>
            </tr>
          </thead>
          <tbody>
            {pages.map((page, i) => (
              <tr key={page.path}>
                <TableCell className="font-mono text-xs font-semibold whitespace-nowrap">{page.path}</TableCell>
                <TableCell>
                  <Sparkline
                    values={series(i + 11, 12, page.change / 6)}
                    good={page.change > 0}
                    label={page.change > 0 ? 'Rising' : 'Falling'}
                    className="h-6 w-20"
                  />
                </TableCell>
                <TableCell numeric>{Math.round(page.sessions * period.scale).toLocaleString('en-GB')}</TableCell>
                <TableCell numeric className={page.change > 0 ? 'text-success-ink' : 'text-destructive-ink'}>
                  {page.change > 0 ? '+' : '−'}
                  {Math.abs(page.change)}%
                </TableCell>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Chat

type Message = { id: number; mine: boolean; text: string }
type Conversation = { name: string; when: string; messages: Message[] }

const initialConversations: Conversation[] = [
  {
    name: 'Ana Lima',
    when: '10:42',
    messages: [
      { id: 1, mine: false, text: 'Are you going to the salsa night at Miradouro on Friday?' },
      { id: 2, mine: true, text: 'Yes! I booked two tickets this morning.' },
      { id: 3, mine: false, text: 'Great, save me a dance. The band starts at 22:00.' },
    ],
  },
  {
    name: 'Tiago Costa',
    when: 'Yesterday',
    messages: [
      { id: 1, mine: true, text: 'How was the bachata workshop?' },
      { id: 2, mine: false, text: 'So good. We finally got the sensual waves right.' },
    ],
  },
  {
    name: 'Marta Silva',
    when: 'Mon',
    messages: [
      { id: 1, mine: false, text: 'Do you know a kizomba class for beginners near Cais do Sodré?' },
      { id: 2, mine: true, text: 'Casa Independente has one on Wednesdays.' },
    ],
  },
  {
    name: 'João Pereira',
    when: 'Sun',
    messages: [{ id: 1, mine: false, text: 'The zouk class is cancelled this week, sorry!' }],
  },
]

function Chat() {
  const [conversations, setConversations] = useState(initialConversations)
  const [selected, setSelected] = useState(initialConversations[0].name)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const current = conversations.find((c) => c.name === selected) ?? conversations[0]
  const visible = conversations.filter((c) => !query.trim() || matchesAll([c.name, ...c.messages.map((m) => m.text)].join(' '), query))

  // New messages scroll into view.
  useLayoutEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [current.messages.length, selected])

  const send = (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setConversations((all) =>
      all.map((c) =>
        c.name === current.name ? { ...c, when: 'Now', messages: [...c.messages, { id: c.messages.length + 1, mine: true, text }] } : c,
      ),
    )
    setDraft('')
  }

  return (
    <div className="grid h-full min-h-[26rem] grid-rows-[auto_1fr] gap-4 @3xl:grid-cols-[17rem_1fr] @3xl:grid-rows-1">
      <Card className="flex min-h-0 flex-col gap-3 p-3">
        <h2 className="m-0 px-2 pt-1 font-display text-xl font-bold">Chat</h2>
        <TextField
          label="Search conversations"
          hideLabel
          type="search"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          startAdornment={searchIcon}
          fullWidth
        />
        <ul className="m-0 flex max-h-44 min-h-0 list-none flex-col gap-1 overflow-y-auto p-0 @3xl:max-h-none">
          {visible.map((c) => {
            // While searching, the preview shows the latest message that matches, so the match is visible.
            const latest = c.messages[c.messages.length - 1]
            const last = (query.trim() && c.messages.findLast((m) => matchesAll(m.text, query))) || latest
            const active = c.name === current.name
            return (
              <li key={c.name}>
                <button
                  type="button"
                  aria-current={active || undefined}
                  onClick={() => setSelected(c.name)}
                  className={cn(
                    'flex w-full cursor-pointer items-start gap-3 rounded-2xl border-2 p-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    active ? 'border-primary/50 bg-primary/10' : 'border-transparent hover:bg-accent',
                  )}
                >
                  <Avatar name={c.name} size="small" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-bold">
                        <Highlight text={c.name} query={query} />
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">{c.when}</span>
                    </span>
                    <span className="line-clamp-2 text-xs font-normal text-muted-foreground">
                      {last.mine && 'You: '}
                      <Highlight text={last.text} query={query} />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
          {!visible.length && <Empty image="simple" size="small" description="No conversations found." />}
        </ul>
      </Card>
      <Card className="flex min-h-0 flex-col p-0">
        <div className="flex items-center gap-3 border-b-2 border-border px-4 py-3">
          <Avatar name={current.name} size="small" />
          <h3 className="m-0 text-base font-bold">{current.name}</h3>
        </div>
        <div
          ref={logRef}
          role="log"
          aria-label={`Messages with ${current.name}`}
          className="flex min-h-40 flex-1 flex-col gap-3 overflow-y-auto p-4"
        >
          {current.messages.map((m) => (
            <div key={m.id} className={cn('flex items-end gap-2', m.mine && 'justify-end')}>
              {!m.mine && <Avatar name={current.name} size="small" className="size-7 text-[10px]" />}
              <p
                className={cn(
                  'm-0 max-w-[75%] rounded-2xl px-4 py-2 text-sm',
                  m.mine
                    ? 'rounded-br-md bg-primary text-primary-foreground'
                    : 'rounded-bl-md border-2 border-border bg-muted text-foreground',
                )}
              >
                <span className="sr-only">{m.mine ? 'You: ' : `${current.name}: `}</span>
                {m.text}
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="flex items-center gap-2 border-t-2 border-border p-3">
          <TextField
            label="Message"
            hideLabel
            placeholder="Write a message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            fullWidth
            className="flex-1"
          />
          <IconButton type="submit" variant="primary" label="Send" icon={<PaperPlaneRightIcon className="size-5" />} />
        </form>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// Settings

function Swatches({ value, onChange, className }: { value: Accent; onChange: (accent: Accent) => void; className?: string }) {
  const name = useId()
  return (
    <fieldset className={cn('m-0 flex flex-wrap items-center gap-3 border-0 p-0', className)}>
      <legend className="sr-only">Accent colour</legend>
      {accents.map((accent) => (
        <label
          key={accent.name}
          title={accent.name}
          style={{ backgroundColor: accent.primary, borderBottomColor: accent.shadow }}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full border-b-4 border-transparent text-white transition-transform hover:scale-110 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:scale-100"
        >
          <input type="radio" name={name} className="peer sr-only" checked={value.name === accent.name} onChange={() => onChange(accent)} />
          <span className="sr-only">{accent.name}</span>
          <CheckIcon aria-hidden="true" weight="bold" className="hidden size-5 peer-checked:block" />
        </label>
      ))}
    </fieldset>
  )
}

function Settings({
  mode,
  onMode,
  accent,
  onAccent,
}: {
  mode: Mode
  onMode: (mode: Mode) => void
  accent: Accent
  onAccent: (accent: Accent) => void
}) {
  const [notify, setNotify] = useState({ events: true, reminders: true, chat: false })
  const [saved, setSaved] = useState(false)
  return (
    <>
      <ViewTitle>Settings</ViewTitle>
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
        <Card
          as="form"
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            setSaved(true)
          }}
          onChange={() => setSaved(false)}
        >
          <CardHeader title="Profile" />
          <TextField label="Name" defaultValue="Ana Lima" fullWidth />
          <TextField label="Email" type="email" defaultValue="ana@lisbondance.example" fullWidth />
          <TextField label="Favourite styles" defaultValue="Salsa, kizomba" helperText="Shown on your profile." fullWidth />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Save</Button>
            <span role="status" className="text-sm font-bold text-success-ink">
              {saved && 'Saved'}
            </span>
          </div>
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <CardHeader title="Notifications" />
            <Switch
              label="New events from venues I follow"
              checked={notify.events}
              onChange={(events) => setNotify({ ...notify, events })}
            />
            <Switch
              label="Reminders the day before"
              checked={notify.reminders}
              onChange={(reminders) => setNotify({ ...notify, reminders })}
            />
            <Switch label="Chat messages" checked={notify.chat} onChange={(chat) => setNotify({ ...notify, chat })} />
          </Card>
          <Card className="flex flex-col gap-4">
            <CardHeader title="Appearance" />
            <Segmented
              label="Mode"
              value={mode}
              onChange={onMode}
              options={[
                { value: 'light', label: 'Light', icon: <SunIcon aria-hidden="true" className="size-4" /> },
                { value: 'dark', label: 'Dark', icon: <MoonIcon aria-hidden="true" className="size-4" /> },
              ]}
            />
            <Swatches value={accent} onChange={onAccent} />
          </Card>
        </div>
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------------------------------------------------
// The window

type View = 'dashboard' | 'analytics' | 'chat' | 'settings'

const mainItems = [
  { view: 'dashboard', icon: SquaresFourIcon },
  { view: 'analytics', icon: ChartLineIcon },
  { view: 'chat', icon: ChatCircleIcon },
] as const

const viewLabels: Record<View, string> = { dashboard: 'Dashboard', analytics: 'Analytics', chat: 'Chat', settings: 'Settings' }

function Navigation({ view, onView }: { view: View; onView: (view: View) => void }) {
  const collapsed = useSiderCollapsed()
  const renderLink: RenderNavLink = ({ href, ...props }) => {
    const target = href.replace('#gallery-', '') as View
    return (
      <a
        href={href}
        // Folded to its icon, the link shows its name on hover.
        title={collapsed ? viewLabels[target] : undefined}
        {...props}
        onClick={(event) => {
          event.preventDefault()
          onView(target)
        }}
      />
    )
  }
  const item = (v: View, icon: NavItem['icon']) => ({ href: `#gallery-${v}`, label: viewLabels[v], icon, active: view === v })
  return (
    <div className="flex min-h-full flex-col gap-2">
      <p className={cn('m-0 px-3 pt-1 text-xs font-bold tracking-wide text-muted-foreground uppercase', collapsed && 'sr-only')}>
        Application
      </p>
      <SideNav label="Gallery" items={mainItems.map((m) => item(m.view, m.icon))} renderLink={renderLink} />
      <SideNav label="Account" className="mt-auto" items={[item('settings', GearSixIcon)]} renderLink={renderLink} />
    </div>
  )
}

export type GalleryProps = {
  /** The mode it starts in; the window has its own switch afterwards. */
  initialMode?: Mode
  className?: string
}

/** A small dance-school app made only of PuniUI components: dashboard, analytics, chat and settings. */
export function Gallery({ initialMode = 'light', className }: GalleryProps) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [accent, setAccent] = useState<Accent>(accents[0])
  const [view, setView] = useState<View>('dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const windowRef = useRef<HTMLElement>(null)
  const titleId = useId()

  // A narrow window starts with the side navigation folded to its icons; the menu button still opens it.
  useEffect(() => {
    const element = windowRef.current
    if (!element) return
    let narrow: boolean | undefined
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < 720
      if (next !== narrow) setCollapsed(next)
      narrow = next
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const views: Record<View, ReactNode> = {
    dashboard: <Dashboard />,
    analytics: <Analytics />,
    chat: <Chat />,
    settings: <Settings mode={mode} onMode={setMode} accent={accent} onAccent={setAccent} />,
  }

  return (
    <div
      className={cn(
        mode === 'dark' && 'dark',
        'flex flex-col items-center gap-4 rounded-3xl bg-background p-4 font-sans text-foreground sm:p-6',
        className,
      )}
      style={themeStyle(mode, accent)}
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Swatches value={accent} onChange={setAccent} />
        <span aria-hidden="true" className="h-8 w-0.5 rounded bg-border" />
        <IconButton
          variant="tool"
          size="small"
          label={expanded ? 'Shrink the window' : 'Grow the window'}
          aria-pressed={expanded}
          onClick={() => setExpanded(!expanded)}
          icon={expanded ? <ArrowsInSimpleIcon className="size-5" /> : <ArrowsOutSimpleIcon className="size-5" />}
        />
      </div>

      <section
        ref={windowRef}
        aria-labelledby={titleId}
        className={cn(
          'flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-b-4 border-border bg-card shadow-lg transition-[height] duration-300 ease-out motion-reduce:transition-none',
          expanded ? 'h-[52rem]' : 'h-[38rem]',
        )}
      >
        <div className="flex h-10 shrink-0 items-center gap-2 border-b-2 border-border bg-muted px-3">
          <span aria-hidden="true" className="flex flex-wrap gap-1.5">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </span>
          <h2 id={titleId} className="m-0 flex-1 text-center text-xs font-bold text-muted-foreground">
            Lisbon Dance · Gallery
          </h2>
          <IconButton
            size="small"
            className="size-7 rounded-lg"
            label="Dark mode"
            aria-pressed={mode === 'dark'}
            onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            icon={mode === 'dark' ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
          />
        </div>

        <Layout className="min-h-0">
          <Header sticky={false} className="border-primary-shadow bg-primary text-primary-foreground md:px-4">
            <IconButton
              label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
              icon={<ListIcon className="size-6" />}
              className="-ml-1 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
            />
            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-primary-foreground text-primary">
              <MusicNotesIcon weight="bold" className="size-5" />
            </span>
            <span className="mr-auto font-display text-lg font-bold">Lisbon Dance</span>
            <Menu
              label="Ana Lima"
              align="end"
              icon={<Avatar name="Ana Lima" size="small" className="size-6 border-0 text-[10px]" />}
              items={[
                { label: 'Profile', icon: <UserIcon className="size-5" />, onSelect: () => setView('settings') },
                { label: 'Settings', icon: <GearSixIcon className="size-5" />, onSelect: () => setView('settings') },
                { type: 'divider' },
                { label: 'Sign out', icon: <SignOutIcon className="size-5" />, onSelect: () => setView('dashboard') },
              ]}
            />
          </Header>
          <Layout className="min-h-0">
            <Sider label="Gallery navigation" collapsed={collapsed} widthClassName="w-56" collapsedWidthClassName="w-[4.75rem]">
              <Navigation view={view} onView={setView} />
            </Sider>
            <Content role="region" aria-label={viewLabels[view]} className="@container overflow-y-auto">
              {views[view]}
            </Content>
          </Layout>
        </Layout>
      </section>
    </div>
  )
}
