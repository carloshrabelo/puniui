import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/utils'

export type ToggleSwitchOption<T extends string> = {
  value: T
  label: string
  /** Decorative icon before the text. */
  icon?: ReactNode
}

export type ToggleSwitchProps<T extends string> = {
  /** Accessible name, e.g. "View". Screen readers hear it with the current option: "View, Map". */
  label: string
  /** The two options, left and right. */
  options: readonly [ToggleSwitchOption<T>, ToggleSwitchOption<T>]
  value: T
  onChange: (value: T) => void
  /** Selected option in light primary instead of full primary. */
  soft?: boolean
  size?: 'small' | 'medium'
  disabled?: boolean
  className?: string
}

/**
 * Two options in the Toggle Button frame that take turns: a click anywhere switches to the other one, and the
 * highlight slides across. For a choice between two values, such as list or map, or monthly or yearly.
 */
export function ToggleSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  soft = false,
  size = 'medium',
  disabled = false,
  className,
}: ToggleSwitchProps<T>) {
  const rootRef = useRef<HTMLButtonElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const index = value === options[1].value ? 1 : 0
  const other = options[1 - index]

  // Same highlight as Segmented: measured in the DOM, moved to the current option, no animation the first time.
  const placed = useRef(false)
  useLayoutEffect(() => {
    const root = rootRef.current
    const pill = pillRef.current
    if (!root || !pill) return
    const place = () => {
      const option = root.querySelectorAll<HTMLElement>('[data-option]')[index]
      if (!option) return
      pill.style.transform = `translateX(${option.offsetLeft}px)`
      pill.style.width = `${option.offsetWidth}px`
      pill.style.opacity = '1'
    }
    if (placed.current) place()
    else {
      pill.style.transition = 'none'
      place()
      pill.getBoundingClientRect() // forces a reflow, so the jump is not animated
      pill.style.transition = ''
      placed.current = true
    }
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
  }, [index])

  const onKeyDown = (event: KeyboardEvent) => {
    // Arrows pick a side; Space and Enter (native button clicks) switch.
    const target = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1, Home: 0, End: 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    if (target !== index) onChange(options[target].value)
  }

  return (
    <button
      ref={rootRef}
      type="button"
      role="switch"
      aria-checked={index === 1}
      aria-label={`${label}, ${options[index].label}`}
      disabled={disabled}
      onClick={() => onChange(other.value)}
      onKeyDown={onKeyDown}
      className={cn(
        'relative inline-flex cursor-pointer gap-1 rounded-2xl border-2 border-b-4 border-border bg-card p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className={cn(
          'absolute top-1 bottom-1 left-0 rounded-xl opacity-0 transition-[transform,width] duration-300 ease-out motion-reduce:transition-none',
          soft ? 'bg-primary/15' : 'bg-primary',
        )}
      />
      {options.map((option, i) => (
        <span
          key={option.value}
          data-option=""
          aria-hidden="true"
          className={cn(
            'relative inline-flex flex-1 items-center justify-center gap-2 rounded-xl font-bold whitespace-nowrap transition-colors duration-300',
            size === 'small' ? 'h-8 min-w-16 px-2.5 text-xs' : 'h-10 min-w-20 px-3 text-sm',
            i === index ? (soft ? 'text-primary-ink' : 'text-primary-foreground') : 'text-muted-foreground',
          )}
        >
          {option.icon}
          {option.label}
        </span>
      ))}
    </button>
  )
}
