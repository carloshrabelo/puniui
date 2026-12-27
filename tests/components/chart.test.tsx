import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BarChart, DonutChart, LineChart, niceTicks, Sparkline } from '../../src/components/ui/chart'
import { labelIndices, linearScale, tickFormatter } from '../../src/components/ui/chart/scale'

// jsdom has no layout: a ResizeObserver that reports a 600×240 box at once, so the charts draw.
class SizedResizeObserver {
  constructor(private callback: ResizeObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ target, contentRect: { width: 600, height: 240 }, borderBoxSize: [{ inlineSize: 600, blockSize: 240 }] } as never],
      this as unknown as ResizeObserver,
    )
  }
  unobserve() {}
  disconnect() {}
}

beforeEach(() => vi.stubGlobal('ResizeObserver', SizedResizeObserver))
afterEach(() => vi.unstubAllGlobals())

const data = [
  { week: 'W1', salsa: 10, bachata: 4 },
  { week: 'W2', salsa: 14, bachata: 6 },
  { week: 'W3', salsa: 9, bachata: 8 },
]
const series = [
  { key: 'salsa', label: 'Salsa' },
  { key: 'bachata', label: 'Bachata' },
]

describe('scales', () => {
  it('picks clean ticks that enclose the data', () => {
    expect(niceTicks(0, 87)).toEqual([0, 25, 50, 75, 100])
    expect(niceTicks(-12, 30)).toEqual([-20, 0, 20, 40])
    expect(niceTicks(0.1, 0.9, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1])
    expect(niceTicks(5, 5)).toEqual([0, 2, 4, 6, 8])
  })

  it('maps the domain to the range and always includes zero', () => {
    const y = linearScale([40, 80], [200, 0])
    expect(y.domain).toEqual([0, 80])
    expect(y(0)).toBe(200)
    expect(y(80)).toBe(0)
    expect(y(40)).toBe(100)
  })

  it('formats an axis in full under 10,000 and compact above', () => {
    expect(tickFormatter([0, 2500, 5000], 'en-GB')(5000)).toBe('5,000')
    expect(tickFormatter([0, 10000, 20000], 'en-US')(20000)).toBe('20K')
  })

  it('keeps axis labels apart and always shows the last one', () => {
    expect(labelIndices(5, 1000)).toEqual([0, 1, 2, 3, 4])
    const shown = labelIndices(30, 300)
    expect(shown[0]).toBe(0)
    expect(shown.at(-1)).toBe(29)
    expect(shown.length).toBeLessThanOrEqual(6)
  })
})

describe('Sparkline', () => {
  it('is hidden from screen readers without a label', () => {
    const { container } = render(<Sparkline values={[1, 3, 2]} />)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('is an image named by its label', () => {
    render(<Sparkline values={[1, 3, 2]} label="Bookings rising" />)
    expect(screen.getByRole('img', { name: 'Bookings rising' })).toBeTruthy()
  })
})

describe('LineChart', () => {
  it('is a figure named by its label, with a legend for two series', () => {
    render(<LineChart label="Bookings per week" data={data} xKey="week" series={series} />)
    const figure = screen.getByRole('figure', { name: 'Bookings per week' })
    expect(within(figure).getByRole('list').textContent).toContain('Salsa')
    expect(within(figure).getByRole('list').textContent).toContain('Bachata')
  })

  it('reads the points with the arrow keys through a live region', () => {
    render(<LineChart label="Bookings per week" data={data} xKey="week" series={series} />)
    const plot = screen.getByRole('region', { name: /Bookings per week\. Use the left and right arrow keys/ })
    act(() => plot.focus())
    // Focus starts on the latest point.
    expect(document.body.textContent).toContain('W3: Salsa 9, Bachata 8')
    fireEvent.keyDown(plot, { key: 'Home' })
    expect(document.body.textContent).toContain('W1: Salsa 10, Bachata 4')
    fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(document.body.textContent).toContain('W2: Salsa 14, Bachata 6')
  })

  it('shows the same numbers as a table', () => {
    render(<LineChart label="Bookings per week" data={data} xKey="week" series={series} formatValue={(v) => `${v} people`} />)
    const toggle = screen.getByRole('button', { name: 'View as table' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Hide table' }).getAttribute('aria-expanded')).toBe('true')
    const table = screen.getByRole('table', { name: 'Bookings per week' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Week', 'Salsa', 'Bachata'])
    expect(within(table).getAllByRole('row')[2].textContent).toBe('W214 people6 people')
  })

  it('shows the empty text with no data, and no table button', () => {
    render(<LineChart label="Bookings" data={[]} xKey="week" series={series} emptyText="No bookings yet" />)
    expect(screen.getByText('No bookings yet')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'View as table' })).toBeNull()
  })
})

describe('BarChart', () => {
  it('moves between categories and series with the arrow keys', () => {
    render(<BarChart label="Students per day" data={data} xKey="week" series={series} />)
    const plot = screen.getByRole('region', { name: /Students per day/ })
    act(() => plot.focus())
    expect(document.body.textContent).toContain('W1, Salsa: 10')
    fireEvent.keyDown(plot, { key: 'ArrowRight' })
    expect(document.body.textContent).toContain('W2, Salsa: 14')
    fireEvent.keyDown(plot, { key: 'ArrowUp' })
    expect(document.body.textContent).toContain('W2, Bachata: 6')
  })

  it('draws one bar per value, each at most 24px thick', () => {
    const { container } = render(<BarChart label="Students per day" data={data} xKey="week" series={series} />)
    const bars = [...container.querySelectorAll('svg path[fill^="var(--chart"]')]
    expect(bars).toHaveLength(6)
    for (const bar of bars) {
      const xs = [...(bar.getAttribute('d') ?? '').matchAll(/[MHLQ]\s*(-?[\d.]+)/g)].map((m) => Number(m[1]))
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(24.01)
    }
  })
})

describe('DonutChart', () => {
  const slices = [
    { label: 'Salsa', value: 50 },
    { label: 'Bachata', value: 30 },
    { label: 'Kizomba', value: 10 },
    { label: 'Zouk', value: 5 },
    { label: 'Forró', value: 3 },
    { label: 'Tango', value: 2 },
  ]

  it('folds the smallest parts into Other and shows the total', () => {
    render(<DonutChart label="Bookings by style" data={slices} totalText="bookings" />)
    const figure = screen.getByRole('figure', { name: 'Bookings by style' })
    const legend = within(figure).getByRole('list').textContent ?? ''
    expect(legend).toContain('Salsa · 50%')
    expect(legend).toContain('Other · 5%')
    expect(legend).not.toContain('Tango')
    expect(figure.textContent).toContain('100')
    expect(figure.textContent).toContain('bookings')
  })

  it('keeps the order given, so colours follow the parts', () => {
    render(
      <DonutChart
        label="Styles"
        data={[
          { label: 'Small', value: 1 },
          { label: 'Big', value: 9 },
        ]}
      />,
    )
    const items = within(screen.getByRole('figure', { name: 'Styles' }))
      .getAllByRole('listitem')
      .map((li) => li.textContent)
    expect(items).toEqual(['Small · 10%', 'Big · 90%'])
  })

  it('reads the parts with the arrow keys', () => {
    render(<DonutChart label="Bookings by style" data={slices.slice(0, 3)} />)
    const plot = screen.getByRole('region', { name: /Bookings by style/ })
    act(() => plot.focus())
    expect(document.body.textContent).toContain('Salsa: 50, 56%')
    fireEvent.keyDown(plot, { key: 'ArrowLeft' })
    expect(document.body.textContent).toContain('Kizomba: 10, 11%')
  })
})

describe('loading', () => {
  it('shows a chart-shaped skeleton on the first load, busy and announced once', () => {
    const { container } = render(<BarChart label="Students per day" data={[]} xKey="week" series={series} loading />)
    const figure = screen.getByRole('figure', { name: 'Students per day' })
    expect(figure.getAttribute('aria-busy')).toBe('true')
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('Loading chart…')
    // The placeholder bars are in a mask, the svg is hidden, and there is no plot or table yet.
    expect(container.querySelectorAll('mask rect').length).toBeGreaterThan(0)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.queryByRole('button', { name: 'View as table' })).toBeNull()
    // Legend placeholders stand in for the two series.
    expect(figure.querySelectorAll('[aria-hidden] > .rounded-full').length).toBe(2)
  })

  it('keeps the chart, dimmed with a badge, while data on screen is refreshed', () => {
    render(<LineChart label="Bookings per week" data={data} xKey="week" series={series} loading updatingText="Refreshing…" />)
    const figure = screen.getByRole('figure', { name: 'Bookings per week' })
    expect(figure.getAttribute('aria-busy')).toBe('true')
    expect(figure.textContent).toContain('Refreshing…')
    expect(figure.querySelector('.opacity-50')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'View as table' })).toBeTruthy()
  })

  it('is no longer busy and says nothing extra once the data is in', () => {
    const { container, rerender } = render(<DonutChart label="Styles" data={[]} loading loadingText="Loading styles…" />)
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('Loading styles…')
    rerender(<DonutChart label="Styles" data={[{ label: 'Salsa', value: 3 }]} loadingText="Loading styles…" />)
    expect(screen.getByRole('figure', { name: 'Styles' }).hasAttribute('aria-busy')).toBe(false)
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe('')
  })

  it('draws a placeholder line for a loading sparkline', () => {
    const { container } = render(<Sparkline values={[]} loading label="Revenue" />)
    expect(screen.getByRole('img', { name: 'Revenue' }).getAttribute('aria-busy')).toBe('true')
    expect(container.querySelector('mask path')).toBeTruthy()
  })
})
