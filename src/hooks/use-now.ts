import { useCallback, useSyncExternalStore } from 'react'

// One clock per unit for the whole app: every component showing "in 5 minutes" re-renders on the same tick.
type Clock = { now: number; listeners: Set<() => void>; timer?: ReturnType<typeof setTimeout> }
const clocks = new Map<number, Clock>()

function clockFor(unit: number): Clock {
  let clock = clocks.get(unit)
  if (!clock) {
    clock = { now: Date.now(), listeners: new Set() }
    clocks.set(unit, clock)
  }
  return clock
}

// Ticks on the unit's boundaries (e.g. at :00 of every minute), so the time shown matches the system clock.
function schedule(unit: number, clock: Clock) {
  clock.timer = setTimeout(
    () => {
      clock.now = Date.now()
      for (const listener of clock.listeners) listener()
      schedule(unit, clock)
    },
    unit - (Date.now() % unit),
  )
}

/**
 * The current time in ms, updated on every `unit` boundary (default: each minute). For "now", "ended" or
 * "in 5 minutes" labels and countdowns. On the server it is the time of the render.
 */
export function useNow(unit = 60_000): number {
  const clock = clockFor(unit)
  // The same function on every render: with a new one, React subscribes again each time, which restarts the clock with a
  // new time, which renders again, without end.
  const subscribe = useCallback(
    (onChange: () => void) => {
      clock.listeners.add(onChange)
      if (clock.timer === undefined) {
        clock.now = Date.now()
        schedule(unit, clock)
      }
      return () => {
        clock.listeners.delete(onChange)
        if (clock.listeners.size === 0) {
          clearTimeout(clock.timer)
          clock.timer = undefined
        }
      }
    },
    [unit, clock],
  )
  return useSyncExternalStore(
    subscribe,
    () => clock.now,
    () => clock.now,
  )
}
